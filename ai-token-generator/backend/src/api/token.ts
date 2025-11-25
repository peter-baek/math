import { Router, Request, Response } from "express";
import { ContractGenerator } from "../services/contractGenerator";
import { ContractValidator } from "../services/contractValidator";
import { Deployer } from "../services/deployer";
import { TokenSpec, DeploymentConfig } from "../types/token";

const router = Router();

const contractGenerator = new ContractGenerator();
const contractValidator = new ContractValidator();
const deployer = new Deployer();

/**
 * POST /api/token/design
 *
 * Generate contract code from token specification
 *
 * Request body:
 * {
 *   "tokenType": "FT|NFT|SBT|ST",
 *   "name": "Token Name",
 *   "symbol": "SYMBOL",
 *   "options": { ... }
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "contract": {
 *     "contractCode": "...",
 *     "contractName": "...",
 *     "templateUsed": "..."
 *   }
 * }
 */
router.post("/design", async (req: Request, res: Response) => {
  try {
    const tokenSpec: TokenSpec = req.body;

    // Validate input
    if (!tokenSpec.tokenType || !tokenSpec.name || !tokenSpec.symbol) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: tokenType, name, symbol",
      });
    }

    // Generate contract
    const generated = await contractGenerator.generateContract(tokenSpec);

    // Save to file
    const filepath = await contractGenerator.saveContract(generated);

    res.json({
      success: true,
      contract: {
        contractCode: generated.contractCode,
        contractName: generated.contractName,
        templateUsed: generated.templateUsed,
        generatedAt: generated.generatedAt,
        filepath,
      },
      tokenSpec: generated.tokenSpec,
    });
  } catch (error: any) {
    console.error("Contract design error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate contract",
    });
  }
});

/**
 * POST /api/token/validate
 *
 * Validate contract code
 *
 * Request body:
 * {
 *   "contractCode": "..."
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "validation": {
 *     "isValid": true,
 *     "errors": [],
 *     "warnings": [],
 *     "checks": { ... }
 *   }
 * }
 */
router.post("/validate", async (req: Request, res: Response) => {
  try {
    const { contractCode } = req.body;

    if (!contractCode) {
      return res.status(400).json({
        success: false,
        error: "Missing contractCode in request body",
      });
    }

    // Validate contract
    const validation = await contractValidator.validateContract(contractCode);

    // Quick syntax check
    const syntaxValid = await contractValidator.quickSyntaxCheck(contractCode);

    res.json({
      success: true,
      validation: {
        ...validation,
        syntaxValid,
      },
    });
  } catch (error: any) {
    console.error("Contract validation error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to validate contract",
    });
  }
});

/**
 * POST /api/token/deploy
 *
 * Deploy contract to blockchain
 *
 * Request body:
 * {
 *   "contract": {
 *     "contractCode": "...",
 *     "contractName": "...",
 *     ...
 *   },
 *   "config": {
 *     "network": "sepolia|avalanche|localhost",
 *     "privateKey": "..." (optional, uses env var if not provided)
 *   }
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "deployment": {
 *     "contractAddress": "0x...",
 *     "transactionHash": "0x...",
 *     "network": "...",
 *     "chainId": 11155111
 *   }
 * }
 */
router.post("/deploy", async (req: Request, res: Response) => {
  try {
    const { contract, config } = req.body;

    if (!contract || !config) {
      return res.status(400).json({
        success: false,
        error: "Missing contract or config in request body",
      });
    }

    const deploymentConfig: DeploymentConfig = config;

    // Validate network
    if (!deployer.isSupportedNetwork(config.network)) {
      return res.status(400).json({
        success: false,
        error: `Unsupported network: ${config.network}`,
      });
    }

    // Get gas estimate
    const estimate = await deployer.estimateDeploymentCost(
      contract,
      deploymentConfig
    );

    // Deploy contract
    const result = await deployer.deployContract(contract, deploymentConfig);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
      });
    }

    res.json({
      success: true,
      deployment: result,
      gasEstimate: estimate,
    });
  } catch (error: any) {
    console.error("Contract deployment error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to deploy contract",
    });
  }
});

/**
 * POST /api/token/estimate-gas
 *
 * Estimate deployment gas cost
 */
router.post("/estimate-gas", async (req: Request, res: Response) => {
  try {
    const { contract, config } = req.body;

    if (!contract || !config) {
      return res.status(400).json({
        success: false,
        error: "Missing contract or config in request body",
      });
    }

    const estimate = await deployer.estimateDeploymentCost(contract, config);

    res.json({
      success: true,
      estimate,
    });
  } catch (error: any) {
    console.error("Gas estimation error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to estimate gas",
    });
  }
});

/**
 * GET /api/token/networks
 *
 * Get list of supported networks
 */
router.get("/networks", async (req: Request, res: Response) => {
  try {
    const networks = [
      await deployer.getNetworkInfo("sepolia"),
      await deployer.getNetworkInfo("avalanche"),
      await deployer.getNetworkInfo("avalancheMainnet"),
      await deployer.getNetworkInfo("localhost"),
    ];

    res.json({
      success: true,
      networks,
    });
  } catch (error: any) {
    console.error("Networks error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to get networks",
    });
  }
});

export default router;
