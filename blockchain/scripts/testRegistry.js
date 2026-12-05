
const hre = require("hardhat");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

async function main() {
  const filePath = path.join(
    __dirname,
    "..",
    "deployments",
    "localhost.json"
  );

  const deployment = JSON.parse(
    fs.readFileSync(filePath, "utf8")
  );

  const [signer] = await hre.ethers.getSigners();

  const contract = new hre.ethers.Contract(
    deployment.address,
    deployment.abi,
    signer
  );

  // Simulate the bytes of an image file.
  const original = Buffer.from("demo-stego-image");
  const hash = "0x" + crypto
    .createHash("sha256")
    .update(original)
    .digest("hex");

  // Register the image hash.
  const tx = await contract.registerImage(hash);
  await tx.wait();

  console.log("Original hash:", hash);
  console.log("Registration successful");

  const verified = await contract.verifyImage(hash);
  console.log("Original image verified:", verified);

  // Simulate a modified image.
  const modified = Buffer.from("modified-stego-image");
  const modifiedHash = "0x" + crypto
    .createHash("sha256")
    .update(modified)
    .digest("hex");

  const tampered = await contract.verifyImage(modifiedHash);
  console.log("Modified image verified:", tampered);

  const record = await contract.getRecord(hash);
  console.log("Registered by:", record[0]);
  console.log(
    "Registration timestamp:",
    new Date(Number(record[1]) * 1000).toISOString()
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
