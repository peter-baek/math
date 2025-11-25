import axios from "axios";
import {
  TokenSpec,
  Message,
  GeneratedContract,
  ValidationResult,
  DeploymentResult,
} from "../types/token";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ========== Chat API ==========

export const chatApi = {
  async startSession(): Promise<{ sessionId: string; greeting: string }> {
    const response = await api.post("/api/chat/start");
    return response.data;
  },

  async sendMessage(
    sessionId: string,
    message: string
  ): Promise<{
    response: string;
    tokenSpec?: Partial<TokenSpec>;
    completed: boolean;
  }> {
    const response = await api.post("/api/chat/message", {
      sessionId,
      message,
    });
    return response.data;
  },

  async getSession(sessionId: string): Promise<{
    sessionId: string;
    messages: Message[];
    tokenSpec: Partial<TokenSpec>;
    completed: boolean;
  }> {
    const response = await api.get(`/api/chat/session/${sessionId}`);
    return response.data.session;
  },

  async deleteSession(sessionId: string): Promise<void> {
    await api.delete(`/api/chat/session/${sessionId}`);
  },

  async validateSpec(tokenSpec: Partial<TokenSpec>): Promise<{
    validation: {
      isComplete: boolean;
      missingFields: string[];
    };
    summary: string;
  }> {
    const response = await api.post("/api/chat/validate-spec", { tokenSpec });
    return response.data;
  },
};

// ========== Token API ==========

export const tokenApi = {
  async designToken(tokenSpec: TokenSpec): Promise<{
    contract: GeneratedContract;
    tokenSpec: TokenSpec;
  }> {
    const response = await api.post("/api/token/design", tokenSpec);
    return response.data;
  },

  async validateContract(
    contractCode: string
  ): Promise<{
    validation: ValidationResult;
  }> {
    const response = await api.post("/api/token/validate", { contractCode });
    return response.data;
  },

  async deployContract(
    contract: GeneratedContract,
    network: string
  ): Promise<{
    deployment: DeploymentResult;
    gasEstimate: {
      estimatedGas: string;
      estimatedCostETH: string;
    };
  }> {
    const response = await api.post("/api/token/deploy", {
      contract,
      config: { network },
    });
    return response.data;
  },

  async estimateGas(
    contract: GeneratedContract,
    network: string
  ): Promise<{
    estimate: {
      estimatedGas: string;
      estimatedCostETH: string;
    };
  }> {
    const response = await api.post("/api/token/estimate-gas", {
      contract,
      config: { network },
    });
    return response.data;
  },

  async getNetworks(): Promise<{
    networks: Array<{
      name: string;
      chainId: number;
      explorer: string;
    }>;
  }> {
    const response = await api.get("/api/token/networks");
    return response.data;
  },
};

export default api;
