
import hashlib
import json
from pathlib import Path

import io

import numpy as np
import torch
from PIL import Image

from fastapi.responses import StreamingResponse

import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from src.models.steganography_model import SteganographyModel

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from web3 import Web3

ROOT = Path(__file__).resolve().parent.parent
DEPLOYMENT_PATH = (
    ROOT / "blockchain" / "deployments" / "localhost.json"
)

if not DEPLOYMENT_PATH.exists():
    raise RuntimeError(
        "Deployment file not found. Deploy the contract first."
    )

deployment = json.loads(DEPLOYMENT_PATH.read_text())

w3 = Web3(
    Web3.HTTPProvider("http://127.0.0.1:8545")
)

if not w3.is_connected():
    raise RuntimeError(
        "Blockchain unavailable. Start 'npx hardhat node'."
    )

account = w3.eth.accounts[0]

contract = w3.eth.contract(
    address=Web3.to_checksum_address(deployment["address"]),
    abi=deployment["abi"],
)

# Load the existing trained CNN checkpoint once at startup.
DEVICE = "mps" if torch.backends.mps.is_available() else "cpu"

CHECKPOINT_PATH = ROOT / "checkpoints" / "final_model_exp4.pth"

model = SteganographyModel().to(DEVICE)

checkpoint = torch.load(
    CHECKPOINT_PATH,
    map_location=DEVICE,
    weights_only=False,
)

model.load_state_dict(checkpoint["model_state_dict"])
model.eval()# Load the existing trained CNN checkpoint once at startup.
DEVICE = "mps" if torch.backends.mps.is_available() else "cpu"

CHECKPOINT_PATH = ROOT / "checkpoints" / "final_model_exp4.pth"

model = SteganographyModel().to(DEVICE)

checkpoint = torch.load(
    CHECKPOINT_PATH,
    map_location=DEVICE,
    weights_only=False,
)

model.load_state_dict(checkpoint["model_state_dict"])
model.eval()

app = FastAPI(
    title="Satellite Image Integrity API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=[
        "X-Integrity-Status",
        "X-Verified-SHA256",
    ],
)


async def get_file_hash(file: UploadFile) -> str:
    contents = await file.read()

    if not contents:
        raise HTTPException(400, "The uploaded file is empty.")

    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(413, "Maximum upload size is 10 MB.")

    return hashlib.sha256(contents).hexdigest()


@app.get("/api/health")
def health():
    return {
        "status": "running",
        "blockchain_connected": w3.is_connected(),
        "chain_id": w3.eth.chain_id,
        "contract_address": deployment["address"],
    }


@app.post("/api/register")
async def register_image(file: UploadFile = File(...)):
    image_hash = await get_file_hash(file)
    hash_bytes = bytes.fromhex(image_hash)

    try:
        tx = contract.functions.registerImage(
            hash_bytes
        ).transact({"from": account})

        receipt = w3.eth.wait_for_transaction_receipt(tx)

        if receipt.status != 1:
            raise HTTPException(
                500, "Blockchain transaction failed."
            )

        return {
            "status": "registered",
            "sha256": image_hash,
            "transaction_hash": receipt["transactionHash"].hex(),
            "block_number": receipt["blockNumber"],
            "contract_address": deployment["address"],
        }

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            400, detail=f"Registration failed: {str(exc)}"
        )


@app.post("/api/verify")
async def verify_image(file: UploadFile = File(...)):
    image_hash = await get_file_hash(file)

    registered = contract.functions.verifyImage(
        bytes.fromhex(image_hash)
    ).call()

    return {
        "sha256": image_hash,
        "registered": registered,
        "integrity": (
            "verified" if registered else "unregistered_or_modified"
        ),
    }


@app.post("/api/embed")
async def embed_images(
    cover_file: UploadFile = File(...),
    secret_file: UploadFile = File(...),
):
    # Read uploaded image bytes.
    cover_bytes = await cover_file.read()
    secret_bytes = await secret_file.read()

    if not cover_bytes or not secret_bytes:
        raise HTTPException(400, "Both images are required.")

    if len(cover_bytes) > 10 * 1024 * 1024:
        raise HTTPException(413, "Cover image exceeds 10 MB.")

    if len(secret_bytes) > 10 * 1024 * 1024:
        raise HTTPException(413, "Secret image exceeds 10 MB.")

    try:
        def preprocess(contents):
            with Image.open(io.BytesIO(contents)) as image:
                image = image.convert("RGB")
                image = image.resize(
                    (64, 64), Image.Resampling.LANCZOS
                )
                array = np.asarray(image, dtype=np.float32) / 255.0

            return (
                torch.from_numpy(array)
                .permute(2, 0, 1)
                .unsqueeze(0)
                .to(DEVICE)
            )

        cover = preprocess(cover_bytes)
        secret = preprocess(secret_bytes)

        with torch.no_grad():
            stego = model.encoder(cover, secret)

        array = (
            stego.squeeze(0)
            .clamp(0, 1)
            .cpu()
            .permute(1, 2, 0)
            .numpy()
            .__mul__(255)
            .round()
            .astype(np.uint8)
        )

        output = io.BytesIO()
        Image.fromarray(array).save(output, format="PNG")
        output.seek(0)

        from fastapi.responses import StreamingResponse

        return StreamingResponse(
            output,
            media_type="image/png",
            headers={
                "Content-Disposition": (
                    'attachment; filename="stego.png"'
                )
            },
        )

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            500, detail=f"CNN embedding failed: {str(exc)}"
        )




@app.post("/api/recover")
async def recover_secret(file: UploadFile = File(...)):
    contents = await file.read()

    if not contents:
        raise HTTPException(400, "The uploaded file is empty.")

    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(413, "Maximum upload size is 10 MB.")

    # 1. Verify integrity BEFORE running the decoder.
    image_hash = hashlib.sha256(contents).hexdigest()

    try:
        registered = contract.functions.verifyImage(
            bytes.fromhex(image_hash)
        ).call()
    except Exception as exc:
        raise HTTPException(
            503, detail=f"Blockchain verification failed: {str(exc)}"
        )

    if not registered:
        raise HTTPException(
            403,
            detail="Integrity verification failed. CNN decoding blocked."
        )

    # 2. Decode only after blockchain verification succeeds.
    try:
        with Image.open(io.BytesIO(contents)) as image:
            image = image.convert("RGB").resize(
                (64, 64), Image.Resampling.LANCZOS
            )
            array = np.asarray(image, dtype=np.float32) / 255.0

        stego_tensor = (
            torch.from_numpy(array)
            .permute(2, 0, 1)
            .unsqueeze(0)
            .to(DEVICE)
        )

        with torch.no_grad():
            recovered = model.decoder(stego_tensor)

        recovered_array = (
            recovered.squeeze(0)
            .clamp(0, 1)
            .cpu()
            .permute(1, 2, 0)
            .numpy()
            .__mul__(255)
            .round()
            .astype(np.uint8)
        )

        output = io.BytesIO()
        Image.fromarray(recovered_array).save(output, format="PNG")
        output.seek(0)

        return StreamingResponse(
            output,
            media_type="image/png",
            headers={
                "X-Integrity-Status": "verified",
                "X-Verified-SHA256": image_hash,
                "Content-Disposition": (
                    'attachment; filename="recovered_secret.png"'
                ),
            },
        )

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            500, detail=f"Secret recovery failed: {str(exc)}"
        )
    