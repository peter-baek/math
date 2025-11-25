/**
 * Token type definitions
 */

export enum TokenType {
  FT = "FT",       // Fungible Token (ERC-20)
  NFT = "NFT",     // Non-Fungible Token (ERC-721)
  SBT = "SBT",     // Soulbound Token (Non-transferable NFT)
  ST = "ST"        // Standard Token (alias for FT)
}

export interface TokenSpec {
  tokenType: TokenType;
  name: string;
  symbol: string;
  options: TokenOptions;
}

export interface TokenOptions {
  // Common options
  maxSupply?: number;

  // ERC20 specific
  decimals?: number;
  initialSupply?: number;
  mintable?: boolean;
  burnable?: boolean;
  pausable?: boolean;

  // ERC721/NFT specific
  baseURI?: string;
  publicMintEnabled?: boolean;

  // SBT specific
  nonTransferable?: boolean;
  revokable?: boolean;
  onePerAddress?: boolean;

  // Access control
  ownerRole?: "deployer" | "custom";
  minterAddresses?: string[];
  pauserAddresses?: string[];
}

export interface GeneratedContract {
  tokenSpec: TokenSpec;
  contractCode: string;
  contractName: string;
  templateUsed: string;
  generatedAt: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  checks: {
    usesOpenZeppelin: boolean;
    hasAccessControl: boolean;
    hasMintingLogic: boolean;
    hasBurningLogic: boolean;
    isPausable: boolean;
    isNonTransferable: boolean; // For SBT
  };
}

export interface DeploymentConfig {
  network: "sepolia" | "avalanche" | "avalancheMainnet" | "localhost";
  privateKey?: string;
  rpcUrl?: string;
  gasLimit?: number;
  gasPrice?: string;
}

export interface DeploymentResult {
  success: boolean;
  contractAddress?: string;
  transactionHash?: string;
  network: string;
  chainId: number;
  deployedAt: string;
  gasUsed?: string;
  error?: string;
}

export interface ConversationState {
  sessionId: string;
  currentStep: number;
  tokenSpec: Partial<TokenSpec>;
  messages: ConversationMessage[];
  completed: boolean;
}

export interface ConversationMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

export const CONVERSATION_STEPS = [
  "token_type_selection",
  "basic_info",
  "supply_config",
  "permissions_config",
  "review_and_confirm",
  "code_generation",
  "validation",
  "deployment"
] as const;

export type ConversationStep = typeof CONVERSATION_STEPS[number];
