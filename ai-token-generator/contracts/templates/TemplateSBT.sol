// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title TemplateSBT
 * @dev Soulbound Token (SBT) - Non-transferable NFT
 *
 * Features:
 * - Non-transferable: Once minted, tokens cannot be transferred
 * - Mintable: MINTER_ROLE can mint new SBTs
 * - Revokable: ADMIN_ROLE can revoke (burn) SBTs if enabled
 * - URI Storage: Each token can have its own metadata URI
 *
 * SBTs are designed to represent credentials, achievements, or identity
 * that should be bound to a specific address.
 */
contract TemplateSBT is ERC721, ERC721URIStorage, AccessControl {
    using Counters for Counters.Counter;

    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    Counters.Counter private _tokenIdCounter;
    string private _baseTokenURI;
    uint256 public maxSupply;
    bool public revokable;

    // Mapping to track if an address already has a token (for one-per-address SBTs)
    mapping(address => bool) private _hasToken;
    bool public onePerAddress;

    event SBTMinted(address indexed to, uint256 indexed tokenId);
    event SBTRevoked(address indexed from, uint256 indexed tokenId);

    /**
     * @dev Constructor
     * @param name_ Token name
     * @param symbol_ Token symbol
     * @param baseURI_ Base URI for token metadata
     * @param maxSupply_ Maximum supply (0 for unlimited)
     * @param revokable_ Whether admin can revoke tokens
     * @param onePerAddress_ Whether each address can only have one token
     */
    constructor(
        string memory name_,
        string memory symbol_,
        string memory baseURI_,
        uint256 maxSupply_,
        bool revokable_,
        bool onePerAddress_
    ) ERC721(name_, symbol_) {
        _baseTokenURI = baseURI_;
        maxSupply = maxSupply_;
        revokable = revokable_;
        onePerAddress = onePerAddress_;

        // Grant roles to deployer
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }

    /**
     * @dev Base URI for computing tokenURI
     */
    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    /**
     * @dev Set base URI
     */
    function setBaseURI(string memory baseURI_) public onlyRole(DEFAULT_ADMIN_ROLE) {
        _baseTokenURI = baseURI_;
    }

    /**
     * @dev Mint new SBT to specified address
     * @param to Address to mint SBT to
     */
    function safeMint(address to) public onlyRole(MINTER_ROLE) {
        require(to != address(0), "Cannot mint to zero address");

        if (onePerAddress) {
            require(!_hasToken[to], "Address already has a token");
        }

        if (maxSupply > 0) {
            require(
                _tokenIdCounter.current() < maxSupply,
                "Max supply reached"
            );
        }

        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        _safeMint(to, tokenId);

        if (onePerAddress) {
            _hasToken[to] = true;
        }

        emit SBTMinted(to, tokenId);
    }

    /**
     * @dev Mint new SBT with custom URI
     * @param to Address to mint SBT to
     * @param uri Token URI
     */
    function safeMintWithURI(
        address to,
        string memory uri
    ) public onlyRole(MINTER_ROLE) {
        require(to != address(0), "Cannot mint to zero address");

        if (onePerAddress) {
            require(!_hasToken[to], "Address already has a token");
        }

        if (maxSupply > 0) {
            require(
                _tokenIdCounter.current() < maxSupply,
                "Max supply reached"
            );
        }

        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        if (onePerAddress) {
            _hasToken[to] = true;
        }

        emit SBTMinted(to, tokenId);
    }

    /**
     * @dev Revoke (burn) an SBT - only if revokable is enabled
     * @param tokenId Token ID to revoke
     */
    function revoke(uint256 tokenId) public onlyRole(DEFAULT_ADMIN_ROLE) {
        require(revokable, "Tokens are not revokable");

        address owner = ownerOf(tokenId);
        _burn(tokenId);

        if (onePerAddress) {
            _hasToken[owner] = false;
        }

        emit SBTRevoked(owner, tokenId);
    }

    /**
     * @dev Get total minted tokens
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev Check if an address has a token (for one-per-address SBTs)
     */
    function hasToken(address account) public view returns (bool) {
        return _hasToken[account];
    }

    // ========== SOULBOUND LOGIC: BLOCK ALL TRANSFERS ==========

    /**
     * @dev Override to prevent transfers - Soulbound behavior
     * Tokens can only be minted and optionally revoked, but never transferred
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal virtual override returns (address) {
        address from = _ownerOf(tokenId);

        // Allow minting (from == address(0))
        // Allow burning (to == address(0))
        // Block all other transfers
        if (from != address(0) && to != address(0)) {
            revert("SBT: Tokens are soulbound and cannot be transferred");
        }

        return super._update(to, tokenId, auth);
    }

    /**
     * @dev Override approve to prevent approvals
     */
    function approve(address /* to */, uint256 /* tokenId */) public virtual override {
        revert("SBT: Approvals are not allowed for soulbound tokens");
    }

    /**
     * @dev Override setApprovalForAll to prevent approvals
     */
    function setApprovalForAll(address /* operator */, bool /* approved */) public virtual override {
        revert("SBT: Approvals are not allowed for soulbound tokens");
    }

    // Required overrides
    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721, ERC721URIStorage, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
