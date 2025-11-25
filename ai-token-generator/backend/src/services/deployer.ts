import { ethers } from "ethers";
import { DeploymentConfig, DeploymentResult, GeneratedContract } from "../types/token";
import * as fs from "fs";
import * as path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

/**
 * Deployer Service
 *
 * Handles deployment of smart contracts to blockchain networks
 */
export class Deployer {
  /**
   * Deploy a contract to the blockchain
   */
  async deployContract(
    generated: GeneratedContract,
    config: DeploymentConfig
  ): Promise<DeploymentResult> {
    try {
      console.log(`🚀 Deploying ${generated.contractName} to ${config.network}...`);

      // Save contract to temporary file
      const contractPath = await this.saveTemporaryContract(generated);

      // Compile contract using Hardhat
      const compilationResult = await this.compileContract();
      if (!compilationResult.success) {
        return {
          success: false,
          network: config.network,
          chainId: 0,
          deployedAt: new Date().toISOString(),
          error: `Compilation failed: ${compilationResult.error}`,
        };
      }

      // Get provider and signer
      const provider = this.getProvider(config);
      const signer = this.getSigner(config, provider);

      // Get network info
      const network = await provider.getNetwork();

      // Get contract factory
      const artifactPath = path.join(
        __dirname,
        `../../../artifacts/contracts/generated/${generated.contractName}.sol/${generated.contractName}.json`
      );

      if (!fs.existsSync(artifactPath)) {
        return {
          success: false,
          network: config.network,
          chainId: Number(network.chainId),
          deployedAt: new Date().toISOString(),
          error: `Artifact not found at ${artifactPath}. Contract may have failed to compile.`,
        };
      }

      const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
      const factory = new ethers.ContractFactory(
        artifact.abi,
        artifact.bytecode,
        signer
      );

      // Deploy contract
      const contract = await factory.deploy();
      await contract.waitForDeployment();

      const address = await contract.getAddress();
      const deploymentTx = contract.deploymentTransaction();

      console.log(`✅ Contract deployed at: ${address}`);

      return {
        success: true,
        contractAddress: address,
        transactionHash: deploymentTx?.hash,
        network: config.network,
        chainId: Number(network.chainId),
        deployedAt: new Date().toISOString(),
        gasUsed: deploymentTx?.gasLimit.toString(),
      };
    } catch (error: any) {
      console.error("Deployment error:", error);

      return {
        success: false,
        network: config.network,
        chainId: 0,
        deployedAt: new Date().toISOString(),
        error: error.message || "Unknown deployment error",
      };
    }
  }

  /**
   * Get provider for network
   */
  private getProvider(config: DeploymentConfig): ethers.JsonRpcProvider {
    let rpcUrl = config.rpcUrl;

    if (!rpcUrl) {
      switch (config.network) {
        case "sepolia":
          rpcUrl = process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org";
          break;
        case "avalanche":
          rpcUrl =
            process.env.AVALANCHE_RPC_URL ||
            "https://api.avax-test.network/ext/bc/C/rpc";
          break;
        case "avalancheMainnet":
          rpcUrl =
            process.env.AVALANCHE_MAINNET_RPC_URL ||
            "https://api.avax.network/ext/bc/C/rpc";
          break;
        case "localhost":
          rpcUrl = "http://127.0.0.1:8545";
          break;
        default:
          throw new Error(`Unsupported network: ${config.network}`);
      }
    }

    return new ethers.JsonRpcProvider(rpcUrl);
  }

  /**
   * Get signer from private key
   */
  private getSigner(
    config: DeploymentConfig,
    provider: ethers.JsonRpcProvider
  ): ethers.Wallet {
    const privateKey = config.privateKey || process.env.PRIVATE_KEY;

    if (!privateKey) {
      throw new Error(
        "Private key not provided. Set PRIVATE_KEY environment variable or pass in config."
      );
    }

    return new ethers.Wallet(privateKey, provider);
  }

  /**
   * Save contract to temporary file for compilation
   */
  private async saveTemporaryContract(
    generated: GeneratedContract
  ): Promise<string> {
    const contractsDir = path.join(__dirname, "../../../contracts/generated");

    if (!fs.existsSync(contractsDir)) {
      fs.mkdirSync(contractsDir, { recursive: true });
    }

    const filename = `${generated.contractName}.sol`;
    const filepath = path.join(contractsDir, filename);

    fs.writeFileSync(filepath, generated.contractCode);

    return filepath;
  }

  /**
   * Compile contract using Hardhat
   */
  private async compileContract(): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const projectRoot = path.join(__dirname, "../../..");
      const { stdout, stderr } = await execAsync("npx hardhat compile", {
        cwd: projectRoot,
      });

      console.log("Compilation output:", stdout);

      if (stderr && !stderr.includes("Warning")) {
        return { success: false, error: stderr };
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Compilation failed",
      };
    }
  }

  /**
   * Verify contract on block explorer (Etherscan/Snowtrace)
   */
  async verifyContract(
    contractAddress: string,
    network: string,
    contractName: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const projectRoot = path.join(__dirname, "../../..");
      const command = `npx hardhat verify --network ${network} ${contractAddress}`;

      const { stdout, stderr } = await execAsync(command, {
        cwd: projectRoot,
      });

      console.log("Verification output:", stdout);

      if (stderr && !stderr.includes("Successfully verified")) {
        return { success: false, error: stderr };
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Verification failed",
      };
    }
  }

  /**
   * Get estimated gas cost for deployment
   */
  async estimateDeploymentCost(
    generated: GeneratedContract,
    config: DeploymentConfig
  ): Promise<{
    estimatedGas: string;
    estimatedCostETH: string;
    estimatedCostUSD?: string;
  }> {
    try {
      const provider = this.getProvider(config);
      const signer = this.getSigner(config, provider);

      // This is a simplified estimation
      // In production, you'd compile and estimate actual gas
      const feeData = await provider.getFeeData();
      const gasPrice = feeData.gasPrice || ethers.parseUnits("50", "gwei");

      // Estimate based on contract type
      // These are rough estimates
      let estimatedGas = 2000000n; // Default estimate

      if (generated.templateUsed === "TemplateERC20") {
        estimatedGas = 1500000n;
      } else if (generated.templateUsed === "TemplateERC721") {
        estimatedGas = 2500000n;
      } else if (generated.templateUsed === "TemplateSBT") {
        estimatedGas = 2800000n;
      }

      const estimatedCost = gasPrice * estimatedGas;
      const estimatedCostETH = ethers.formatEther(estimatedCost);

      return {
        estimatedGas: estimatedGas.toString(),
        estimatedCostETH,
      };
    } catch (error) {
      console.error("Gas estimation error:", error);
      return {
        estimatedGas: "Unknown",
        estimatedCostETH: "Unknown",
      };
    }
  }

  /**
   * Check if network is supported
   */
  isSupportedNetwork(network: string): boolean {
    const supported = ["sepolia", "avalanche", "avalancheMainnet", "localhost"];
    return supported.includes(network);
  }

  /**
   * Get network info
   */
  async getNetworkInfo(network: string): Promise<{
    name: string;
    chainId: number;
    explorer: string;
  }> {
    const networks: Record<string, any> = {
      sepolia: {
        name: "Ethereum Sepolia Testnet",
        chainId: 11155111,
        explorer: "https://sepolia.etherscan.io",
      },
      avalanche: {
        name: "Avalanche Fuji Testnet",
        chainId: 43113,
        explorer: "https://testnet.snowtrace.io",
      },
      avalancheMainnet: {
        name: "Avalanche C-Chain",
        chainId: 43114,
        explorer: "https://snowtrace.io",
      },
      localhost: {
        name: "Local Hardhat Network",
        chainId: 31337,
        explorer: "N/A",
      },
    };

    return networks[network] || { name: "Unknown", chainId: 0, explorer: "N/A" };
  }
}
