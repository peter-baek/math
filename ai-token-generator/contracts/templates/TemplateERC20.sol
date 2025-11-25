// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title TemplateERC20
 * @dev Fungible Token (FT) template with configurable features
 *
 * Features:
 * - Mintable: MINTER_ROLE can mint new tokens
 * - Burnable: Token holders can burn their tokens
 * - Pausable: PAUSER_ROLE can pause all transfers
 * - Role-based access control
 */
contract TemplateERC20 is ERC20, ERC20Burnable, ERC20Pausable, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    uint8 private _decimals;
    uint256 public maxSupply;
    bool public mintingEnabled;

    /**
     * @dev Constructor
     * @param name_ Token name
     * @param symbol_ Token symbol
     * @param decimals_ Number of decimals
     * @param initialSupply_ Initial supply (will be minted to deployer)
     * @param maxSupply_ Maximum supply (0 for unlimited)
     * @param mintingEnabled_ Whether additional minting is allowed
     */
    constructor(
        string memory name_,
        string memory symbol_,
        uint8 decimals_,
        uint256 initialSupply_,
        uint256 maxSupply_,
        bool mintingEnabled_
    ) ERC20(name_, symbol_) {
        _decimals = decimals_;
        maxSupply = maxSupply_;
        mintingEnabled = mintingEnabled_;

        // Grant roles to deployer
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);

        // Mint initial supply to deployer
        if (initialSupply_ > 0) {
            _mint(msg.sender, initialSupply_ * 10 ** decimals_);
        }
    }

    /**
     * @dev Returns the number of decimals
     */
    function decimals() public view virtual override returns (uint8) {
        return _decimals;
    }

    /**
     * @dev Mint new tokens
     * @param to Address to mint tokens to
     * @param amount Amount to mint
     */
    function mint(address to, uint256 amount) public onlyRole(MINTER_ROLE) {
        require(mintingEnabled, "Minting is disabled");

        if (maxSupply > 0) {
            require(
                totalSupply() + amount <= maxSupply,
                "Max supply exceeded"
            );
        }

        _mint(to, amount);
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
     * @dev Disable minting permanently
     */
    function disableMinting() public onlyRole(DEFAULT_ADMIN_ROLE) {
        mintingEnabled = false;
    }

    // Required overrides
    function _update(
        address from,
        address to,
        uint256 value
    ) internal virtual override(ERC20, ERC20Pausable) {
        super._update(from, to, value);
    }
}
