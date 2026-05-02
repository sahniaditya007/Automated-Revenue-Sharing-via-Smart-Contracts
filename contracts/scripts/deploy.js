const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying RevenueSplit with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const RevenueSplit = await hre.ethers.getContractFactory("RevenueSplit");
  const split = await RevenueSplit.deploy();
  await split.waitForDeployment();

  const address = await split.getAddress();
  console.log("\n✅ RevenueSplit deployed to:", address);
  console.log("Network:", hre.network.name, `(chainId: ${hre.network.config.chainId})`);

  // Copy ABI artifact to frontend
  const artifactSrc = path.join(
    __dirname,
    "../artifacts/contracts/RevenueSplit.sol/RevenueSplit.json"
  );
  const artifactDst = path.join(__dirname, "../../app/src/RevenueSplit.json");

  if (fs.existsSync(artifactSrc)) {
    fs.copyFileSync(artifactSrc, artifactDst);
    console.log("📋 ABI copied to app/src/RevenueSplit.json");
  }

  // Write deployed address to a file for reference
  const deployInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    address,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
  };

  const deployInfoPath = path.join(__dirname, "../deployments.json");
  let existing = {};
  if (fs.existsSync(deployInfoPath)) {
    existing = JSON.parse(fs.readFileSync(deployInfoPath, "utf8"));
  }
  existing[hre.network.name] = deployInfo;
  fs.writeFileSync(deployInfoPath, JSON.stringify(existing, null, 2));
  console.log("📝 Deployment info saved to contracts/deployments.json");

  console.log("\n👉 Next step: set VITE_CONTRACT_ADDRESS=" + address + " in app/.env");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
