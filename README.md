# Deep Learning-Based Satellite Image Steganography with Blockchain-Based Integrity Verification

A full-stack academic project combining CNN-based image steganography
with blockchain-based integrity verification.

The application uses a trained CNN encoder--decoder (Experiment 4) to
hide a secret RGB image inside a satellite cover image. The generated
stego image can be registered on a local Hardhat blockchain using its
SHA-256 hash. Verification checks the uploaded image against the
blockchain record before allowing CNN-based recovery.

> **Project status:** The CNN model, blockchain layer, FastAPI backend,
> and React frontend have been integrated and tested end to end in the
> local development environment.

## Features

-   Hide a secret image inside a satellite cover image using the
    Experiment 4 CNN encoder.
-   Recover the secret image using the corresponding decoder.
-   Generate SHA-256 fingerprints for stego images.
-   Register image hashes through a Solidity smart contract.
-   Verify image integrity against the local blockchain.
-   Reject unregistered or modified images before CNN recovery.
-   Provide a React web interface for hiding, verification, and
    recovery.

## Technology stack

  Layer            Technologies
  ---------------- -----------------------------------------
  Deep learning    Python, PyTorch, CNN encoder--decoder
  Dataset          EuroSAT RGB
  Selected model   Experiment 4
  Backend          FastAPI, Uvicorn, Web3.py
  Integrity        SHA-256 (`hashlib`)
  Blockchain       Solidity, Hardhat local network
  Frontend         React, Vite, Tailwind CSS, Lucide React

## System architecture

``` text
React Frontend (localhost:5173)
            |
            v
     FastAPI Backend (localhost:8000)
        /        |          \
       v         v           v
   CNN Model   SHA-256      Web3.py
       |                     |
       v                     v
 Stego/Recovered       Solidity Contract
     Images                  |
                             v
                    Hardhat Node (:8545)
```

The blockchain stores the image hash and registration metadata, not the
complete image file.

## Repository structure

The following is the expected high-level local structure. Check your
checkout if any directory name differs.

``` text
project-root/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── blockchain/
│   ├── contracts/
│   │   └── ImageIntegrity.sol
│   ├── scripts/
│   │   ├── deploy.js
│   │   └── testRegistry.js
│   ├── deployments/
│   │   └── localhost.json
│   ├── hardhat.config.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── checkpoints/
│   └── final_model_exp4.pth
├── src/
│   ├── data/
│   ├── models/
│   ├── training/
│   └── evaluation/
├── results/
├── docs/
└── README.md
```

## Prerequisites

Install: - Git - Python compatible with the PyTorch version used by the
project - Node.js and npm (LTS recommended) - A modern browser

Check:

``` bash
git --version
python3 --version
node --version
npm --version
```

No real ETH, paid RPC provider, or public blockchain account is required
for the local Hardhat demo.

## Run the project from scratch

Run the blockchain node, backend, and frontend in **three separate
terminals**. Deploy the smart contract after starting the local
blockchain and before starting the backend.

### 1. Clone the repository

``` bash
git clone https://github.com/Srushti-Pounikar/Deep-Learning-Based-Image-Steganography-with-Blockchain-Integration.git
cd Deep-Learning-Based-Image-Steganography-with-Blockchain-Integration
```

If you already have the project locally, open a terminal at the project
root.

### 2. Set up the Python environment

``` bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Windows PowerShell activation:

``` powershell
.venv\Scripts\Activate.ps1
```

If your model inference code imports packages listed only in a
root-level `requirements.txt`, install that file in the same activated
environment too:

``` bash
cd ..
pip install -r requirements.txt
cd backend
```

### 3. Install and start the local blockchain

Open a **new terminal** at the project root:

``` bash
cd blockchain
npm install
npx hardhat node
```

Keep this terminal running. The local JSON-RPC endpoint is normally:

``` text
http://127.0.0.1:8545
```

Hardhat's displayed accounts and test ETH are for local development
only. Never use the development private keys on a real network.

### 4. Deploy the smart contract

Open another terminal at the project root:

``` bash
cd blockchain
npx hardhat compile
npx hardhat run scripts/deploy.js --network localhost
```

The deployment script is expected to create or update:

``` text
blockchain/deployments/localhost.json
```

The backend reads the deployed contract address and ABI from the
deployment information. Start the Hardhat node before deploying. If the
local chain is reset or restarted with a fresh state, deploy the
contract again and ensure the backend uses the new deployment details.

If your `hardhat.config.js` or deployment script uses a different
network name/output path, follow the actual code in your checkout.

### 5. Start the FastAPI backend

Open another terminal:

``` bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Windows PowerShell: activate with `.venv\Scripts\Activate.ps1` instead.

Backend URL:

``` text
http://127.0.0.1:8000
```

Interactive API documentation:

``` text
http://127.0.0.1:8000/docs
```

Health endpoint:

``` text
http://127.0.0.1:8000/api/health
```

Ensure the Experiment 4 checkpoint exists at the path configured by the
backend/model code:

``` text
checkpoints/final_model_exp4.pth
```

The checkpoint is required for inference. Retraining is not required if
the checkpoint is present and compatible with the model architecture.

### 6. Start the React frontend

Open another terminal:

``` bash
cd frontend
npm install
npm run dev
```

Vite normally serves the application at:

``` text
http://localhost:5173
```

If port 5173 is already occupied, use the URL printed by Vite.

### 7. Open and use the application

Open `http://localhost:5173` in your browser.

1.  **Hide Image:** Select the satellite cover image and secret image,
    then run the hiding workflow. Save the generated stego image and
    register it if registration is a separate action in the UI.
2.  **Verify Integrity:** Upload the registered stego image and check it
    against the blockchain record.
3.  **Recover Secret:** Upload the stego image and start recovery. The
    backend must verify integrity before running the CNN decoder.

Keep all three services running during the demo:

  Component         Address
  ----------------- -------------------------
  Hardhat node      `http://127.0.0.1:8545`
  FastAPI backend   `http://127.0.0.1:8000`
  React frontend    `http://localhost:5173`

## Application workflow

### Hide image and register

``` text
Cover Image + Secret Image
          |
          v
      CNN Encoder
          |
          v
       Stego Image
          |
          v
        SHA-256
          |
          v
 Blockchain Registration
```

### Verify integrity

``` text
Uploaded Stego Image
          |
          v
       SHA-256
          |
          v
 Compare with Blockchain
          |
       +--+--+
       |     |
     Match  No match
       |     |
   Verified Rejected
```

### Recover secret

``` text
Uploaded Stego Image
          |
          v
 Blockchain Integrity Check
          |
       +--+--+
       |     |
     Valid  Invalid
       |     |
       v     v
  CNN Decoder Reject Recovery
       |
       v
 Recovered Secret Image
```

## API endpoints

The backend exposes the following application routes:

  Method   Endpoint          Purpose
  -------- ----------------- -----------------------------------------------
  GET      `/api/health`     Check backend/service status
  POST     `/api/register`   Register an image fingerprint
  POST     `/api/verify`     Verify an uploaded image against the registry
  POST     `/api/hide`       Generate a stego image using the CNN encoder
  POST     `/api/recover`    Verify and recover the secret image

Use `http://127.0.0.1:8000/docs` to inspect the exact multipart field
names, request parameters, and response formats in the current
implementation.

## Model and dataset

The deep learning experiments use the **EuroSAT RGB** dataset with 64 ×
64 RGB images.

  Split          Images
  ------------ --------
  Training       18,900
  Validation      4,050
  Testing         4,050

Experiment 4 is selected as the final model.

Checkpoint:

``` text
checkpoints/final_model_exp4.pth
```

Model architecture:

``` text
src/models/steganography_model.py
```

## Integrity verification design

1.  The backend calculates a SHA-256 fingerprint of the stego image.
2.  The hash and registration metadata are written to the Solidity
    contract.
3.  During verification, the backend calculates the hash of the uploaded
    file and checks the blockchain registry.
4.  Unregistered or modified images fail verification.
5.  The recovery workflow must stop if integrity verification fails; the
    CNN decoder must not process a rejected image.

Registration and verification must hash the same file representation.
Re-encoding, recompressing, or otherwise changing the file after
registration changes its file-byte hash, even if the image looks
visually identical.

## Troubleshooting

### Deployment file not found

If the backend reports that the deployment file is missing:

1.  Start `npx hardhat node`.
2.  Compile and deploy the contract.
3.  Confirm `blockchain/deployments/localhost.json` exists.
4.  Restart the backend.

### Backend cannot connect to port 8545

The Hardhat node may not be running, or the backend RPC URL may differ.
Start the node and check the RPC URL configured in `backend/main.py`.

### Verification fails after restarting Hardhat

A fresh local chain has fresh state. Redeploy the contract and ensure
the backend loads the new deployment JSON.

### Model checkpoint not found

Check that `final_model_exp4.pth` exists at the configured checkpoint
path. Confirm the path used by the backend and run the backend from the
expected project directory.

### Python module not found

Activate the backend virtual environment and run:

``` bash
pip install -r requirements.txt
```

### `npm run dev` reports a missing script

Make sure the terminal is inside `frontend`:

``` bash
cd frontend
npm install
npm run
npm run dev
```

Check that `frontend/package.json` contains the Vite `dev` script.

### Frontend cannot reach the backend

-   Confirm FastAPI is running on port 8000.
-   Check the API base URL used by the frontend.
-   Check FastAPI CORS configuration.
-   Inspect the browser console and backend terminal for the actual
    error.

## Important notes

-   This setup uses a local Hardhat development network, not a public
    production blockchain.
-   Local blockchain state may be lost when the node is reset; redeploy
    the contract when necessary.
-   Keep the blockchain node, backend, and frontend running
    simultaneously during use.
-   Do not commit `.venv/`, `node_modules/`, Python cache files,
    temporary outputs, or private credentials.
-   Do not use Hardhat development private keys on a real blockchain.
-   The exact script names, paths, ports, and environment variables in
    the checked-out code are authoritative. Update this README if the
    implementation changes.

## Contributors

- Ashwin Sangokar
- Srushti Pounikar
- Anish Rajigare
- Anjali Shendge 


