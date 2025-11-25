import { TokenSpec, TokenType, GeneratedContract } from "../types/token";
import * as fs from "fs";
import * as path from "path";

/**
 * Contract Generator Service
 *
 * Generates Solidity smart contract code based on token specifications
 * using OpenZeppelin-based templates.
 */
export class ContractGenerator {
  private templatesPath: string;

  constructor() {
    // Path to contract templates
    this.templatesPath = path.join(__dirname, "../../../contracts/templates");
  }

  /**
   * Generate contract code from token specification
   */
  async generateContract(tokenSpec: TokenSpec): Promise<GeneratedContract> {
    const { tokenType, name, symbol, options } = tokenSpec;

    let contractCode: string;
    let templateUsed: string;
    let contractName: string;

    switch (tokenType) {
      case TokenType.FT:
      case TokenType.ST:
        contractCode = this.generateERC20(name, symbol, options);
        templateUsed = "TemplateERC20";
        contractName = this.toContractName(name);
        break;

      case TokenType.NFT:
        contractCode = this.generateERC721(name, symbol, options);
        templateUsed = "TemplateERC721";
        contractName = this.toContractName(name);
        break;

      case TokenType.SBT:
        contractCode = this.generateSBT(name, symbol, options);
        templateUsed = "TemplateSBT";
        contractName = this.toContractName(name);
        break;

      default:
        throw new Error(`Unsupported token type: ${tokenType}`);
    }

    return {
      tokenSpec,
      contractCode,
      contractName,
      templateUsed,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Generate ERC20 contract code
   */
  private generateERC20(name: string, symbol: string, options: any): string {
    const {
      decimals = 18,
      initialSupply = 0,
      maxSupply = 0,
      mintable = true,
    } = options;

    const contractName = this.toContractName(name);

    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title ${contractName}
 * @dev ${name} - AI Generated Fungible Token
 */
contract ${contractName} is ERC20, ERC20Burnable, ERC20Pausable, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    uint8 private _decimals;
    uint256 public maxSupply;
    bool public mintingEnabled;

    constructor() ERC20("${name}", "${symbol}") {
        _decimals = ${decimals};
        maxSupply = ${maxSupply > 0 ? maxSupply + " * 10 ** decimals()" : "0"};
        mintingEnabled = ${mintable};

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);

        ${initialSupply > 0 ? `_mint(msg.sender, ${initialSupply} * 10 ** decimals());` : "// No initial supply"}
    }

    function decimals() public view virtual override returns (uint8) {
        return _decimals;
    }

    function mint(address to, uint256 amount) public onlyRole(MINTER_ROLE) {
        require(mintingEnabled, "Minting is disabled");
        if (maxSupply > 0) {
            require(totalSupply() + amount <= maxSupply, "Max supply exceeded");
        }
        _mint(to, amount);
    }

    function pause() public onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() public onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    function disableMinting() public onlyRole(DEFAULT_ADMIN_ROLE) {
        mintingEnabled = false;
    }

    function _update(address from, address to, uint256 value)
        internal
        virtual
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
`;
  }

  /**
   * Generate ERC721 contract code
   */
  private generateERC721(name: string, symbol: string, options: any): string {
    const {
      baseURI = "",
      maxSupply = 0,
      publicMintEnabled = false,
    } = options;

    const contractName = this.toContractName(name);

    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title ${contractName}
 * @dev ${name} - AI Generated NFT Collection
 */
contract ${contractName} is ERC721, ERC721URIStorage, ERC721Burnable, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    uint256 private _nextTokenId;
    string private _baseTokenURI;
    uint256 public maxSupply;
    bool public publicMintEnabled;

    constructor() ERC721("${name}", "${symbol}") {
        _baseTokenURI = "${baseURI}";
        maxSupply = ${maxSupply};
        publicMintEnabled = ${publicMintEnabled};

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }

    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    function setBaseURI(string memory baseURI_) public onlyRole(DEFAULT_ADMIN_ROLE) {
        _baseTokenURI = baseURI_;
    }

    function safeMint(address to) public {
        if (!publicMintEnabled) {
            require(hasRole(MINTER_ROLE, msg.sender), "Caller is not a minter");
        }
        if (maxSupply > 0) {
            require(_nextTokenId < maxSupply, "Max supply reached");
        }

        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
    }

    function totalSupply() public view returns (uint256) {
        return _nextTokenId;
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
`;
  }

  /**
   * Generate Soulbound Token contract code
   */
  private generateSBT(name: string, symbol: string, options: any): string {
    const {
      baseURI = "",
      maxSupply = 0,
      revokable = true,
      onePerAddress = true,
    } = options;

    const contractName = this.toContractName(name);

    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title ${contractName}
 * @dev ${name} - AI Generated Soulbound Token (Non-Transferable)
 */
contract ${contractName} is ERC721, ERC721URIStorage, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    uint256 private _nextTokenId;
    string private _baseTokenURI;
    uint256 public maxSupply;
    bool public revokable;
    bool public onePerAddress;

    mapping(address => bool) private _hasToken;

    event SBTMinted(address indexed to, uint256 indexed tokenId);
    event SBTRevoked(address indexed from, uint256 indexed tokenId);

    constructor() ERC721("${name}", "${symbol}") {
        _baseTokenURI = "${baseURI}";
        maxSupply = ${maxSupply};
        revokable = ${revokable};
        onePerAddress = ${onePerAddress};

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }

    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    function safeMint(address to) public onlyRole(MINTER_ROLE) {
        require(to != address(0), "Cannot mint to zero address");

        if (onePerAddress) {
            require(!_hasToken[to], "Address already has a token");
        }
        if (maxSupply > 0) {
            require(_nextTokenId < maxSupply, "Max supply reached");
        }

        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);

        if (onePerAddress) {
            _hasToken[to] = true;
        }

        emit SBTMinted(to, tokenId);
    }

    function revoke(uint256 tokenId) public onlyRole(DEFAULT_ADMIN_ROLE) {
        require(revokable, "Tokens are not revokable");
        address owner = ownerOf(tokenId);
        _burn(tokenId);

        if (onePerAddress) {
            _hasToken[owner] = false;
        }

        emit SBTRevoked(owner, tokenId);
    }

    function totalSupply() public view returns (uint256) {
        return _nextTokenId;
    }

    function hasToken(address account) public view returns (bool) {
        return _hasToken[account];
    }

    // SOULBOUND: Block all transfers
    function _update(address to, uint256 tokenId, address auth)
        internal
        virtual
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);

        if (from != address(0) && to != address(0)) {
            revert("SBT: Tokens are soulbound and cannot be transferred");
        }

        return super._update(to, tokenId, auth);
    }

    function approve(address /* to */, uint256 /* tokenId */) public virtual override {
        revert("SBT: Approvals are not allowed for soulbound tokens");
    }

    function setApprovalForAll(address /* operator */, bool /* approved */) public virtual override {
        revert("SBT: Approvals are not allowed for soulbound tokens");
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
`;
  }

  /**
   * Convert token name to valid Solidity contract name
   */
  private toContractName(name: string): string {
    // Remove special characters and spaces, capitalize words
    return name
      .split(/[\s-_]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join("")
      .replace(/[^a-zA-Z0-9]/g, "");
  }

  /**
   * Save generated contract to file
   */
  async saveContract(
    generated: GeneratedContract,
    outputPath?: string
  ): Promise<string> {
    const dir = outputPath || path.join(__dirname, "../../../contracts/generated");

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const filename = `${generated.contractName}.sol`;
    const filepath = path.join(dir, filename);

    fs.writeFileSync(filepath, generated.contractCode);

    return filepath;
  }
}
