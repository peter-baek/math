export enum TokenType {
  FT = "FT",
  NFT = "NFT",
  SBT = "SBT",
  ST = "ST",
}

export interface TokenSpec {
  tokenType: TokenType;
  name: string;
  symbol: string;
  options: TokenOptions;
}

export interface TokenOptions {
  maxSupply?: number;
  decimals?: number;
  initialSupply?: number;
  mintable?: boolean;
  burnable?: boolean;
  pausable?: boolean;
  baseURI?: string;
  publicMintEnabled?: boolean;
  nonTransferable?: boolean;
  revokable?: boolean;
  onePerAddress?: boolean;
  ownerRole?: "deployer" | "custom";
  minterAddresses?: string[];
  pauserAddresses?: string[];
}

export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

export interface ChatSession {
  sessionId: string;
  messages: Message[];
  tokenSpec?: Partial<TokenSpec>;
  completed: boolean;
}

export interface GeneratedContract {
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
    isNonTransferable: boolean;
  };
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

export const CONVERSATION_STEPS = [
  "Token Type Selection",
  "Basic Information",
  "Supply Configuration",
  "Permissions & Access",
  "Review & Confirm",
  "Code Generation",
  "Validation",
  "Deployment",
] as const;

export type ConversationStep = typeof CONVERSATION_STEPS[number];
