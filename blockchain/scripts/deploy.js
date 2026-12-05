const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const Factory = await hre.ethers.getContractFactory(
    "ImageIntegrity"
  );

  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();

  const artifact = await hre.artifacts.readArtifact(
    "ImageIntegrity"
  );

  const deployment = {
    address: address,
    abi: artifact.abi,
    network: "localhost",
    chainId: 31337
  };

  const output = path.join(
    __dirname,
    "..",
    "deployments",
    "localhost.json"
  );

  fs.writeFileSync(
    output,
    JSON.stringify(deployment, null, 2)
  );

  console.log("Contract deployed:", address);
  console.log("Deployment saved:", output);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});