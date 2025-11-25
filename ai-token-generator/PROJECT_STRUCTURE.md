# AI Token Generator - Project Structure

## 📁 Directory Structure

```
ai-token-generator/
├── contracts/                  # Smart Contracts
│   ├── templates/             # Template contracts for each token type
│   │   ├── TemplateERC20.sol  # Fungible Token (FT/ST)
│   │   ├── TemplateERC721.sol # Non-Fungible Token (NFT)
│   │   ├── TemplateSBT.sol    # Soulbound Token (SBT)
│   │   └── TemplateERC1155.sol
│   └── generated/             # Dynamically generated contracts
│
├── scripts/                   # Hardhat deployment scripts
│   ├── deploy.ts
│   └── verify.ts
│
├── backend/                   # Node.js + TypeScript Backend
│   ├── src/
│   │   ├── api/              # API Routes
│   │   │   ├── token.ts      # Token endpoints
│   │   │   └── chat.ts       # Chat endpoints
│   │   ├── services/         # Business Logic
│   │   │   ├── contractGenerator.ts
│   │   │   ├── contractValidator.ts
│   │   │   ├── deployer.ts
│   │   │   └── llmService.ts
│   │   ├── utils/            # Utilities
│   │   │   ├── templateEngine.ts
│   │   │   └── logger.ts
│   │   └── server.ts         # Express app entry
│   ├── tests/
│   └── package.json
│
├── frontend/                  # Next.js + React Frontend
│   ├── src/
│   │   ├── components/       # React Components
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── TokenSummaryCard.tsx
│   │   │   └── ProgressSteps.tsx
│   │   ├── pages/            # Next.js Pages
│   │   │   ├── index.tsx
│   │   │   └── api/          # API Routes (Next.js)
│   │   ├── services/         # API Clients
│   │   │   ├── tokenApi.ts
│   │   │   └── llmClient.ts
│   │   ├── hooks/            # Custom Hooks
│   │   │   └── useChat.ts
│   │   └── types/            # TypeScript Types
│   │       └── token.ts
│   ├── public/
│   └── package.json
│
├── hardhat.config.ts          # Hardhat Configuration
├── tsconfig.json              # TypeScript Configuration
├── docker-compose.yml         # Docker Setup
└── README.md                  # Documentation
```

## 🏗️ Architecture Layers

### 1. Conversation Engine Layer (Frontend + LLM)
- **Responsibility**: Convert natural language to structured token spec JSON
- **Components**: ChatInterface, LLM API integration
- **Output**: TokenSpec JSON

### 2. Token Design/Validation Layer (Backend)
- **Responsibility**: Template selection, option validation
- **Components**: contractGenerator, contractValidator
- **Output**: Validated token configuration

### 3. Contract Code Generation Layer (Backend + Hardhat)
- **Responsibility**: Generate Solidity code from templates
- **Components**: templateEngine, Hardhat compilation
- **Output**: Compiled smart contract

### 4. Deployment & Management Layer (Backend + Blockchain)
- **Responsibility**: Deploy contracts to blockchain
- **Components**: deployer service, blockchain RPC
- **Output**: Contract address, ABI, transaction hash

## 🔄 Data Flow

1. User message → Frontend
2. Frontend → LLM API → Structured JSON
3. Frontend → Backend API (`/api/token/design`)
4. Backend generates contract code
5. Backend validates code (`/api/token/validate`)
6. Backend deploys contract (`/api/token/deploy`)
7. Contract address + metadata saved to DB
8. Frontend displays result

## 🛠️ Technology Stack

- **Blockchain**: EVM (Avalanche C-Chain / Ethereum Sepolia)
- **Smart Contracts**: Solidity ^0.8.20 + OpenZeppelin
- **Contract Toolchain**: Hardhat
- **Backend**: Node.js + Express + TypeScript
- **Frontend**: Next.js 14 + React + TypeScript
- **AI**: OpenAI API (GPT-4)
- **Database**: PostgreSQL
- **Deployment**: Docker + Docker Compose
