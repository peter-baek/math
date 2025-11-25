// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title TemplateERC721
 * @dev Non-Fungible Token (NFT) template with configurable features
 *
 * Features:
 * - Mintable: MINTER_ROLE can mint new NFTs
 * - Burnable: Token owners can burn their NFTs
 * - Pausable: PAUSER_ROLE can pause all transfers
 * - URI Storage: Each token can have its own metadata URI
 * - Max Supply: Optional maximum supply limit
 */
contract TemplateERC721 is
    ERC721,
    ERC721URIStorage,
    ERC721Burnable,
    ERC721Pausable,
    AccessControl
{
    using Counters for Counters.Counter;

    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    Counters.Counter private _tokenIdCounter;
    string private _baseTokenURI;
    uint256 public maxSupply;
    bool public publicMintEnabled;

    /**
     * @dev Constructor
     * @param name_ Token name
     * @param symbol_ Token symbol
     * @param baseURI_ Base URI for token metadata
     * @param maxSupply_ Maximum supply (0 for unlimited)
     * @param publicMintEnabled_ Whether public minting is allowed
     */
    constructor(
        string memory name_,
        string memory symbol_,
        string memory baseURI_,
        uint256 maxSupply_,
        bool publicMintEnabled_
    ) ERC721(name_, symbol_) {
        _baseTokenURI = baseURI_;
        maxSupply = maxSupply_;
        publicMintEnabled = publicMintEnabled_;

        // Grant roles to deployer
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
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
     * @dev Mint new NFT to specified address
     * @param to Address to mint NFT to
     */
    function safeMint(address to) public {
        if (!publicMintEnabled) {
            require(hasRole(MINTER_ROLE, msg.sender), "Caller is not a minter");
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
    }

    /**
     * @dev Mint new NFT with custom URI
     * @param to Address to mint NFT to
     * @param uri Token URI
     */
    function safeMintWithURI(
        address to,
        string memory uri
    ) public onlyRole(MINTER_ROLE) {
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
    }

    /**
     * @dev Pause all token transfers
     */
    function pause() public onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause all token transfers
     */
    function unpause() public onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    /**
     * @dev Get total minted tokens
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    // Required overrides
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal virtual override(ERC721, ERC721Pausable) returns (address) {
        return super._update(to, tokenId, auth);
    }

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
