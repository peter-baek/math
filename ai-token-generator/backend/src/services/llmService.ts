import OpenAI from "openai";
import { ConversationMessage, TokenSpec, TokenType, ConversationStep } from "../types/token";

/**
 * LLM Service
 *
 * Handles conversation with OpenAI to guide users through token creation
 */
export class LLMService {
  private openai: OpenAI;
  private model: string;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || "your-api-key-here",
    });
    this.model = process.env.OPENAI_MODEL || "gpt-4";
  }

  /**
   * System prompt for the AI assistant
   */
  private getSystemPrompt(): string {
    return `You are an AI assistant helping users create custom blockchain tokens through conversation.

Your role:
1. Guide users step-by-step through token creation
2. Ask clarifying questions to understand their needs
3. Extract structured token specifications from natural language
4. Explain blockchain concepts in simple terms
5. Ensure users understand the implications of their choices

Token Types Available:
- FT (Fungible Token): Like traditional cryptocurrencies (e.g., USDC, DAI)
- NFT (Non-Fungible Token): Unique digital assets (e.g., art, collectibles)
- SBT (Soulbound Token): Non-transferable credentials/achievements
- ST (Standard Token): Alias for Fungible Token

Conversation Flow:
1. Token Type Selection: Ask what type of token they want to create
2. Basic Info: Get name and symbol
3. Supply Configuration: Total supply, max supply, minting options
4. Permissions: Who can mint/burn/pause the token
5. Review: Summarize and confirm specifications
6. Generation: Create the smart contract

Guidelines:
- Be conversational and friendly
- Ask ONE question at a time
- Explain technical terms simply
- Confirm understanding before proceeding
- Highlight important security considerations
- When user confirms specifications, output a JSON summary in this exact format:

\`\`\`json
{
  "tokenType": "FT|NFT|SBT|ST",
  "name": "Token Name",
  "symbol": "SYMBOL",
  "options": {
    "decimals": 18,
    "initialSupply": 1000000,
    "maxSupply": 10000000,
    "mintable": true,
    "burnable": true,
    "pausable": true,
    "baseURI": "https://...",
    "publicMintEnabled": false,
    "revokable": true,
    "onePerAddress": true
  }
}
\`\`\`

Remember: Security and clarity are paramount. Help users make informed decisions.`;
  }

  /**
   * Process a conversation turn
   */
  async chat(
    messages: ConversationMessage[],
    userMessage: string
  ): Promise<{ response: string; tokenSpec?: Partial<TokenSpec> }> {
    // Add user message
    const conversationHistory = [
      { role: "system" as const, content: this.getSystemPrompt() },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant" | "system",
        content: m.content,
      })),
      { role: "user" as const, content: userMessage },
    ];

    // Call OpenAI
    const completion = await this.openai.chat.completions.create({
      model: this.model,
      messages: conversationHistory,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const response = completion.choices[0]?.message?.content || "";

    // Try to extract token spec from response
    const tokenSpec = this.extractTokenSpec(response);

    return { response, tokenSpec };
  }

  /**
   * Extract structured token specification from AI response
   */
  private extractTokenSpec(response: string): Partial<TokenSpec> | undefined {
    // Look for JSON code block
    const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);

    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);

        // Validate and normalize
        if (parsed.tokenType && parsed.name && parsed.symbol) {
          return {
            tokenType: parsed.tokenType as TokenType,
            name: parsed.name,
            symbol: parsed.symbol,
            options: parsed.options || {},
          };
        }
      } catch (error) {
        console.error("Failed to parse token spec JSON:", error);
      }
    }

    return undefined;
  }

  /**
   * Generate initial greeting message
   */
  getGreeting(): string {
    return `👋 Welcome to the AI Token Generator!

I'm here to help you create your own custom blockchain token through a simple conversation.

I can help you create:
- **FT** (Fungible Token): Traditional cryptocurrency tokens
- **NFT** (Non-Fungible Token): Unique digital collectibles
- **SBT** (Soulbound Token): Non-transferable credentials
- **ST** (Standard Token): General-purpose tokens

Let's get started! What type of token would you like to create today?`;
  }

  /**
   * Validate token specification completeness
   */
  validateTokenSpec(spec: Partial<TokenSpec>): {
    isComplete: boolean;
    missingFields: string[];
  } {
    const required = ["tokenType", "name", "symbol"];
    const missing: string[] = [];

    for (const field of required) {
      if (!spec[field as keyof TokenSpec]) {
        missing.push(field);
      }
    }

    // Type-specific validation
    if (spec.tokenType === TokenType.FT || spec.tokenType === TokenType.ST) {
      if (spec.options?.decimals === undefined) {
        missing.push("options.decimals");
      }
    }

    if (spec.tokenType === TokenType.NFT || spec.tokenType === TokenType.SBT) {
      if (!spec.options?.baseURI) {
        missing.push("options.baseURI");
      }
    }

    return {
      isComplete: missing.length === 0,
      missingFields: missing,
    };
  }

  /**
   * Generate summary of token specification
   */
  generateSummary(spec: TokenSpec): string {
    let summary = `## Token Summary\n\n`;
    summary += `**Type:** ${spec.tokenType}\n`;
    summary += `**Name:** ${spec.name}\n`;
    summary += `**Symbol:** ${spec.symbol}\n\n`;

    summary += `### Configuration\n`;

    if (spec.tokenType === TokenType.FT || spec.tokenType === TokenType.ST) {
      summary += `- Decimals: ${spec.options.decimals || 18}\n`;
      summary += `- Initial Supply: ${spec.options.initialSupply?.toLocaleString() || 0}\n`;
      summary += `- Max Supply: ${spec.options.maxSupply?.toLocaleString() || "Unlimited"}\n`;
      summary += `- Mintable: ${spec.options.mintable ? "Yes" : "No"}\n`;
      summary += `- Burnable: ${spec.options.burnable ? "Yes" : "No"}\n`;
      summary += `- Pausable: ${spec.options.pausable ? "Yes" : "No"}\n`;
    }

    if (spec.tokenType === TokenType.NFT) {
      summary += `- Base URI: ${spec.options.baseURI || "Not set"}\n`;
      summary += `- Max Supply: ${spec.options.maxSupply?.toLocaleString() || "Unlimited"}\n`;
      summary += `- Public Mint: ${spec.options.publicMintEnabled ? "Yes" : "No"}\n`;
    }

    if (spec.tokenType === TokenType.SBT) {
      summary += `- Base URI: ${spec.options.baseURI || "Not set"}\n`;
      summary += `- Max Supply: ${spec.options.maxSupply?.toLocaleString() || "Unlimited"}\n`;
      summary += `- Revokable: ${spec.options.revokable ? "Yes" : "No"}\n`;
      summary += `- One Per Address: ${spec.options.onePerAddress ? "Yes" : "No"}\n`;
    }

    return summary;
  }
}
