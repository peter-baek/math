# 🚀 AI Token Generator

**ChatGPT-style conversational interface for creating custom blockchain tokens (FT, NFT, SBT) powered by AI.**

Create secure, production-ready smart contracts through natural language conversation - no coding required!

---

## ✨ Features

- **🤖 AI-Powered Conversation**: Chat naturally with GPT-4 to design your token
- **🎯 Multiple Token Types**:
  - **FT** (Fungible Token): ERC-20 standard tokens
  - **NFT** (Non-Fungible Token): ERC-721 unique digital assets
  - **SBT** (Soulbound Token): Non-transferable credentials/achievements
  - **ST** (Standard Token): General-purpose tokens
- **🔒 Security First**: Built with OpenZeppelin contracts
- **✅ Auto-Validation**: Smart contract security checks
- **🌐 Multi-Network**: Deploy to Ethereum, Avalanche, and more
- **💻 Modern UI**: ChatGPT-style interface built with Next.js
- **📦 Full-Stack**: Backend API + Frontend + Smart Contracts

---

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  Frontend   │ ───> │   Backend    │ ───> │ Blockchain  │
│  (Next.js)  │      │  (Express)   │      │   (EVM)     │
└─────────────┘      └──────────────┘      └─────────────┘
       │                     │                      │
       │                     │                      │
   Chat UI           LLM + Contract          Smart Contracts
                     Generator                (Solidity)
```

**Data Flow**:
1. User chats with AI → Structured token spec
2. Backend generates Solidity code from templates
3. Validation checks security & standards
4. Deploy to blockchain network
5. Return contract address & transaction hash

---

## 📁 Project Structure

```
ai-token-generator/
├── contracts/              # Smart Contracts
│   ├── templates/         # ERC20, ERC721, SBT templates
│   └── generated/         # AI-generated contracts
├── scripts/               # Hardhat deployment scripts
├── backend/               # Node.js + Express API
│   ├── src/
│   │   ├── api/          # REST endpoints
│   │   ├── services/     # Business logic
│   │   └── types/        # TypeScript types
├── frontend/              # Next.js + React UI
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Next.js pages
│   │   ├── hooks/        # Custom hooks
│   │   └── services/     # API clients
├── docker-compose.yml     # Docker orchestration
├── hardhat.config.ts      # Hardhat configuration
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Docker & Docker Compose (optional)
- OpenAI API Key
- Ethereum wallet private key (for deployment)

### 1. Clone & Install

```bash
git clone <repository-url>
cd ai-token-generator

# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 2. Configure Environment

```bash
# Copy example env files
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit .env files with your keys:
# - OPENAI_API_KEY
# - PRIVATE_KEY (for deployment)
# - RPC URLs for networks
```

### 3. Run with Docker (Recommended)

```bash
docker-compose up -d
```

This starts:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- PostgreSQL: localhost:5432

### 4. Run Manually

#### Terminal 1: Backend
```bash
cd backend
npm run dev
```

#### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

#### Terminal 3: Hardhat (optional)
```bash
# Run local blockchain
npx hardhat node
```

---

## 🎯 Usage

### Step 1: Start Conversation

Open http://localhost:3000 and start chatting:

```
User: "I want to create a Soulbound Token for my community achievements"

AI: "Great! Soulbound Tokens are perfect for non-transferable credentials.
     Let's start with the basics. What would you like to name your token?"

User: "Community Achievement Badge"

AI: "Excellent! And what symbol should it have? (e.g., CAB, BADGE)"
```

### Step 2: Configure Token

The AI will guide you through:
- Token type (FT, NFT, SBT, ST)
- Name and symbol
- Supply limits
- Minting/burning permissions
- Transfer rules
- Access control

### Step 3: Generate Contract

Once complete, click **"Generate Contract"** to create the Solidity code.

### Step 4: Validate

Click **"Validate Contract"** to run security checks:
- OpenZeppelin compliance
- Access control review
- Common vulnerability checks
- Soulbound enforcement (for SBT)

### Step 5: Deploy

Click **"Deploy to Blockchain"** and select network:
- `localhost` - Local Hardhat network (for testing)
- `sepolia` - Ethereum Sepolia testnet
- `avalanche` - Avalanche Fuji testnet
- `avalancheMainnet` - Avalanche C-Chain mainnet

---

## 🔧 API Endpoints

### Chat API

```bash
# Start chat session
POST /api/chat/start

# Send message
POST /api/chat/message
{
  "sessionId": "...",
  "message": "I want to create an NFT"
}

# Get session
GET /api/chat/session/:sessionId
```

### Token API

```bash
# Generate contract
POST /api/token/design
{
  "tokenType": "SBT",
  "name": "Achievement Badge",
  "symbol": "ACH",
  "options": { ... }
}

# Validate contract
POST /api/token/validate
{
  "contractCode": "pragma solidity..."
}

# Deploy contract
POST /api/token/deploy
{
  "contract": { ... },
  "config": {
    "network": "sepolia"
  }
}
```

---

## 🧪 Testing

### Compile Contracts

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
```

### Deploy to Local Network

```bash
# Terminal 1: Start local node
npx hardhat node

# Terminal 2: Deploy
npx hardhat run scripts/deploy.ts --network localhost
```

---

## 🌐 Supported Networks

| Network | Chain ID | RPC URL |
|---------|----------|---------|
| Ethereum Sepolia | 11155111 | https://rpc.sepolia.org |
| Avalanche Fuji | 43113 | https://api.avax-test.network/ext/bc/C/rpc |
| Avalanche C-Chain | 43114 | https://api.avax.network/ext/bc/C/rpc |
| Localhost | 31337 | http://127.0.0.1:8545 |

---

## 🔐 Security Considerations

1. **Never commit private keys** - Use environment variables
2. **Test on testnets first** - Always test before mainnet
3. **Review generated contracts** - AI is powerful but not perfect
4. **Run validation checks** - Use the built-in validator
5. **Audit for production** - Get professional audits for production use
6. **Use OpenZeppelin** - All templates use audited OpenZeppelin contracts

---

## 🛠️ Technology Stack

### Smart Contracts
- Solidity ^0.8.20
- OpenZeppelin Contracts 5.0
- Hardhat

### Backend
- Node.js + TypeScript
- Express.js
- OpenAI GPT-4 API
- ethers.js v6
- PostgreSQL

### Frontend
- Next.js 14
- React 18
- TypeScript
- TailwindCSS
- Lucide Icons

### DevOps
- Docker & Docker Compose
- GitHub Actions (CI/CD)

---

## 📚 Token Templates

### FT (Fungible Token)
- ERC-20 standard
- Mintable, burnable, pausable
- Role-based access control
- Max supply cap (optional)

### NFT (Non-Fungible Token)
- ERC-721 standard
- Unique token IDs
- Metadata URI support
- Enumerable extension
- Max supply limit (optional)

### SBT (Soulbound Token)
- ERC-721 based
- **Non-transferable** (enforced at contract level)
- Revokable (optional)
- One-per-address (optional)
- Perfect for credentials & achievements

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

- OpenZeppelin for secure contract libraries
- Hardhat for development tooling
- OpenAI for GPT-4 API
- Next.js team for the amazing framework

---

## 📞 Support

- **Issues**: https://github.com/your-repo/issues
- **Discussions**: https://github.com/your-repo/discussions
- **Twitter**: @yourhandle

---

## 🗺️ Roadmap

- [ ] Add ERC-1155 support
- [ ] Integrate with Web3 wallets (MetaMask, WalletConnect)
- [ ] Add contract verification (Etherscan/Snowtrace)
- [ ] Multi-language support
- [ ] Advanced tokenomics features
- [ ] Template marketplace
- [ ] Governance token templates

---

**Built with ❤️ by the AI Token Generator team**

*Create tokens, not code!*
