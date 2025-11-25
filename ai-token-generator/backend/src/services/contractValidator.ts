import { ValidationResult } from "../types/token";

/**
 * Contract Validator Service
 *
 * Validates generated Solidity smart contracts for:
 * - OpenZeppelin standards compliance
 * - Security best practices
 * - Required functionality
 */
export class ContractValidator {
  /**
   * Validate contract code
   */
  async validateContract(contractCode: string): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Security and compliance checks
    const checks = {
      usesOpenZeppelin: this.checkOpenZeppelin(contractCode),
      hasAccessControl: this.checkAccessControl(contractCode),
      hasMintingLogic: this.checkMintingLogic(contractCode),
      hasBurningLogic: this.checkBurningLogic(contractCode),
      isPausable: this.checkPausable(contractCode),
      isNonTransferable: this.checkNonTransferable(contractCode),
    };

    // Validate OpenZeppelin usage
    if (!checks.usesOpenZeppelin) {
      errors.push(
        "Contract does not use OpenZeppelin libraries. This is required for security and standards compliance."
      );
    }

    // Validate access control
    if (!checks.hasAccessControl) {
      warnings.push(
        "Contract does not implement access control. Consider using OpenZeppelin's AccessControl or Ownable."
      );
    }

    // Check for common security issues
    this.checkSecurityIssues(contractCode, errors, warnings);

    // Check for Soulbound compliance if non-transferable
    if (checks.isNonTransferable) {
      this.validateSoulbound(contractCode, errors, warnings);
    }

    const isValid = errors.length === 0;

    return {
      isValid,
      errors,
      warnings,
      checks,
    };
  }

  /**
   * Check if contract uses OpenZeppelin
   */
  private checkOpenZeppelin(code: string): boolean {
    return code.includes("@openzeppelin/contracts");
  }

  /**
   * Check if contract has access control
   */
  private checkAccessControl(code: string): boolean {
    return (
      code.includes("AccessControl") ||
      code.includes("Ownable") ||
      code.includes("onlyOwner") ||
      code.includes("onlyRole")
    );
  }

  /**
   * Check if contract has minting logic
   */
  private checkMintingLogic(code: string): boolean {
    return code.includes("function mint") || code.includes("function safeMint");
  }

  /**
   * Check if contract has burning logic
   */
  private checkBurningLogic(code: string): boolean {
    return (
      code.includes("Burnable") ||
      code.includes("function burn") ||
      code.includes("function _burn")
    );
  }

  /**
   * Check if contract is pausable
   */
  private checkPausable(code: string): boolean {
    return (
      code.includes("Pausable") ||
      code.includes("function pause") ||
      code.includes("whenNotPaused")
    );
  }

  /**
   * Check if contract is non-transferable (Soulbound)
   */
  private checkNonTransferable(code: string): boolean {
    // Check for transfer blocking logic
    const hasTransferBlock =
      code.includes("revert") &&
      (code.includes("transferFrom") ||
        code.includes("safeTransferFrom") ||
        code.includes("soulbound") ||
        code.includes("cannot be transferred"));

    const hasApprovalBlock =
      code.includes("approve") && code.includes("revert");

    return hasTransferBlock || hasApprovalBlock;
  }

  /**
   * Validate Soulbound Token implementation
   */
  private validateSoulbound(
    code: string,
    errors: string[],
    warnings: string[]
  ): void {
    // Check if transferFrom is blocked
    if (!code.includes("function _update")) {
      warnings.push(
        "SBT should override _update function to block transfers"
      );
    }

    // Check if approve is blocked
    if (
      !code.includes("function approve") ||
      !code.includes("revert")
    ) {
      warnings.push(
        "SBT should override approve function to prevent approvals"
      );
    }

    // Check if setApprovalForAll is blocked
    if (
      !code.includes("function setApprovalForAll") ||
      !code.includes("revert")
    ) {
      warnings.push(
        "SBT should override setApprovalForAll to prevent approvals"
      );
    }
  }

  /**
   * Check for common security issues
   */
  private checkSecurityIssues(
    code: string,
    errors: string[],
    warnings: string[]
  ): void {
    // Check for unchecked external calls
    if (code.includes(".call(") && !code.includes("(bool success,")) {
      warnings.push(
        "External calls should check return values to prevent silent failures"
      );
    }

    // Check for reentrancy protection (basic check)
    if (
      code.includes("external payable") &&
      !code.includes("nonReentrant") &&
      !code.includes("ReentrancyGuard")
    ) {
      warnings.push(
        "Consider using ReentrancyGuard for payable functions to prevent reentrancy attacks"
      );
    }

    // Check for proper require statements
    if (code.includes("require(") && !code.includes('require(')) {
      // Basic check for require without messages
      const requireWithoutMessage = /require\([^,)]+\);/g;
      if (requireWithoutMessage.test(code)) {
        warnings.push(
          "Some require statements lack error messages. Add messages for better debugging."
        );
      }
    }

    // Check for hardcoded addresses (potential security risk)
    if (/0x[0-9a-fA-F]{40}/.test(code) && !code.includes("address(0)")) {
      warnings.push(
        "Contract contains hardcoded addresses. Ensure these are intentional and documented."
      );
    }

    // Check for unsafe integer operations (should use Solidity 0.8.x)
    if (!code.includes("pragma solidity ^0.8")) {
      warnings.push(
        "Use Solidity 0.8.x or higher for built-in overflow/underflow protection"
      );
    }

    // Check for public state variables that might expose sensitive data
    if (code.includes("public") && code.includes("private")) {
      warnings.push(
        "Review public state variables to ensure no sensitive data is exposed"
      );
    }

    // Check for proper event emissions
    if (code.includes("function mint") && !code.includes("emit")) {
      warnings.push(
        "Consider emitting events for important state changes (e.g., minting, burning)"
      );
    }

    // Check license identifier
    if (!code.includes("SPDX-License-Identifier")) {
      errors.push(
        "Missing SPDX-License-Identifier. Add license identifier at the top of the file."
      );
    }

    // Check pragma
    if (!code.includes("pragma solidity")) {
      errors.push(
        "Missing pragma solidity statement. Specify Solidity version."
      );
    }
  }

  /**
   * Validate token economics
   */
  validateTokenEconomics(
    maxSupply: number,
    initialSupply: number,
    mintable: boolean
  ): { isValid: boolean; warnings: string[] } {
    const warnings: string[] = [];

    if (maxSupply > 0 && initialSupply > maxSupply) {
      warnings.push(
        "Initial supply exceeds max supply. This will cause deployment to fail."
      );
    }

    if (!mintable && initialSupply === 0) {
      warnings.push(
        "Token is not mintable and has zero initial supply. No tokens will ever exist."
      );
    }

    if (maxSupply === 0 && mintable) {
      warnings.push(
        "Unlimited max supply with minting enabled. Consider setting a max supply cap."
      );
    }

    return {
      isValid: warnings.length === 0,
      warnings,
    };
  }

  /**
   * Quick syntax validation
   */
  async quickSyntaxCheck(contractCode: string): Promise<boolean> {
    // Basic syntax checks
    const hasMatchingBraces =
      (contractCode.match(/{/g) || []).length ===
      (contractCode.match(/}/g) || []).length;

    const hasMatchingParens =
      (contractCode.match(/\(/g) || []).length ===
      (contractCode.match(/\)/g) || []).length;

    const hasContractKeyword = contractCode.includes("contract ");

    return hasMatchingBraces && hasMatchingParens && hasContractKeyword;
  }
}
