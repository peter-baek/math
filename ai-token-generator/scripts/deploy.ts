import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * Deployment script for AI Token Generator
 *
 * This script can deploy any of the template contracts:
 * - TemplateERC20 (FT/ST)
 * - TemplateERC721 (NFT)
 * - TemplateSBT (Soulbound Token)
 *
 * Usage:
 * npx hardhat run scripts/deploy.ts --network <network>
 */

interface DeploymentConfig {
  contractType: "ERC20" | "ERC721" | "SBT";
  params: any;
}

async function deployERC20(params: any) {
  console.log("\n🚀 Deploying ERC20 Token...");

  const {
    name = "My Token",
    symbol = "MTK",
    decimals = 18,
    initialSupply = 1000000,
    maxSupply = 0,
    mintingEnabled = true
  } = params;

  const TemplateERC20 = await ethers.getContractFactory("TemplateERC20");
  const token = await TemplateERC20.deploy(
    name,
    symbol,
    decimals,
    initialSupply,
    maxSupply,
    mintingEnabled
  );

  await token.waitForDeployment();
  const address = await token.getAddress();

  console.log(`✅ ERC20 Token deployed to: ${address}`);
  console.log(`   Name: ${name}`);
  console.log(`   Symbol: ${symbol}`);
  console.log(`   Decimals: ${decimals}`);
  console.log(`   Initial Supply: ${initialSupply}`);

  return { address, contract: token };
}

async function deployERC721(params: any) {
  console.log("\n🚀 Deploying ERC721 NFT...");

  const {
    name = "My NFT",
    symbol = "MNFT",
    baseURI = "https://api.example.com/metadata/",
    maxSupply = 0,
    publicMintEnabled = false
  } = params;

  const TemplateERC721 = await ethers.getContractFactory("TemplateERC721");
  const nft = await TemplateERC721.deploy(
    name,
    symbol,
    baseURI,
    maxSupply,
    publicMintEnabled
  );

  await nft.waitForDeployment();
  const address = await nft.getAddress();

  console.log(`✅ ERC721 NFT deployed to: ${address}`);
  console.log(`   Name: ${name}`);
  console.log(`   Symbol: ${symbol}`);
  console.log(`   Base URI: ${baseURI}`);
  console.log(`   Max Supply: ${maxSupply || "Unlimited"}`);

  return { address, contract: nft };
}

async function deploySBT(params: any) {
  console.log("\n🚀 Deploying Soulbound Token (SBT)...");

  const {
    name = "My SBT",
    symbol = "MSBT",
    baseURI = "https://api.example.com/sbt/",
    maxSupply = 0,
    revokable = true,
    onePerAddress = true
  } = params;

  const TemplateSBT = await ethers.getContractFactory("TemplateSBT");
  const sbt = await TemplateSBT.deploy(
    name,
    symbol,
    baseURI,
    maxSupply,
    revokable,
    onePerAddress
  );

  await sbt.waitForDeployment();
  const address = await sbt.getAddress();

  console.log(`✅ Soulbound Token deployed to: ${address}`);
  console.log(`   Name: ${name}`);
  console.log(`   Symbol: ${symbol}`);
  console.log(`   Base URI: ${baseURI}`);
  console.log(`   Revokable: ${revokable}`);
  console.log(`   One Per Address: ${onePerAddress}`);

  return { address, contract: sbt };
}

async function saveDeployment(
  contractType: string,
  address: string,
  network: string,
  params: any
) {
  const deployment = {
    contractType,
    address,
    network,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    deployedAt: new Date().toISOString(),
    params,
  };

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const filename = `${contractType}_${network}_${Date.now()}.json`;
  const filepath = path.join(deploymentsDir, filename);

  fs.writeFileSync(filepath, JSON.stringify(deployment, null, 2));
  console.log(`\n📝 Deployment info saved to: ${filepath}`);
}

async function main() {
  const [deployer] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();

  console.log("\n========================================");
  console.log("AI Token Generator - Deployment Script");
  console.log("========================================");
  console.log(`\n📍 Network: ${network.name} (Chain ID: ${network.chainId})`);
  console.log(`👤 Deployer: ${deployer.address}`);
  console.log(`💰 Balance: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} ETH`);

  // Example: Deploy all three types for testing
  // In production, this would be called by the backend API with specific params

  // Deploy ERC20
  const erc20Result = await deployERC20({
    name: "AI Generated Token",
    symbol: "AIGT",
    decimals: 18,
    initialSupply: 1000000,
    maxSupply: 10000000,
    mintingEnabled: true
  });
  await saveDeployment("ERC20", erc20Result.address, network.name, {});

  // Deploy ERC721
  const erc721Result = await deployERC721({
    name: "AI Generated NFT",
    symbol: "AIGNFT",
    baseURI: "ipfs://QmExample/",
    maxSupply: 10000,
    publicMintEnabled: false
  });
  await saveDeployment("ERC721", erc721Result.address, network.name, {});

  // Deploy SBT
  const sbtResult = await deploySBT({
    name: "AI Generated SBT",
    symbol: "AIGSBT",
    baseURI: "ipfs://QmSBT/",
    maxSupply: 0,
    revokable: true,
    onePerAddress: true
  });
  await saveDeployment("SBT", sbtResult.address, network.name, {});

  console.log("\n========================================");
  console.log("✅ All deployments completed!");
  console.log("========================================\n");
}

// Export deployment functions for use by backend API
export { deployERC20, deployERC721, deploySBT, saveDeployment };

// Run deployment if executed directly
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
