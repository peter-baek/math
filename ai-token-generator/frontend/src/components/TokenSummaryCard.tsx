import React from "react";
import { TokenSpec, TokenType } from "../types/token";
import {
  Coins,
  Image,
  Award,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface TokenSummaryCardProps {
  tokenSpec: Partial<TokenSpec>;
  isComplete: boolean;
}

export default function TokenSummaryCard({
  tokenSpec,
  isComplete,
}: TokenSummaryCardProps) {
  if (!tokenSpec.tokenType) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center space-x-2 mb-4">
          <AlertCircle className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-800">
            Token Configuration
          </h2>
        </div>
        <p className="text-gray-500 text-sm">
          Start chatting to configure your token...
        </p>
      </div>
    );
  }

  const getTokenIcon = (type: TokenType) => {
    switch (type) {
      case TokenType.FT:
      case TokenType.ST:
        return <Coins className="w-6 h-6" />;
      case TokenType.NFT:
        return <Image className="w-6 h-6" />;
      case TokenType.SBT:
        return <Award className="w-6 h-6" />;
    }
  };

  const getTokenTypeLabel = (type: TokenType) => {
    switch (type) {
      case TokenType.FT:
        return "Fungible Token";
      case TokenType.ST:
        return "Standard Token";
      case TokenType.NFT:
        return "Non-Fungible Token";
      case TokenType.SBT:
        return "Soulbound Token";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
            {getTokenIcon(tokenSpec.tokenType)}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              {tokenSpec.name || "Unnamed Token"}
            </h2>
            <p className="text-sm text-gray-500">
              {getTokenTypeLabel(tokenSpec.tokenType)}
            </p>
          </div>
        </div>

        {isComplete && (
          <div className="flex items-center space-x-1 text-green-600">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm font-medium">Complete</span>
          </div>
        )}
      </div>

      {/* Token Details */}
      <div className="space-y-3">
        {tokenSpec.symbol && (
          <InfoRow label="Symbol" value={tokenSpec.symbol} />
        )}

        {(tokenSpec.tokenType === TokenType.FT ||
          tokenSpec.tokenType === TokenType.ST) && (
          <>
            {tokenSpec.options?.decimals !== undefined && (
              <InfoRow
                label="Decimals"
                value={tokenSpec.options.decimals.toString()}
              />
            )}
            {tokenSpec.options?.initialSupply !== undefined && (
              <InfoRow
                label="Initial Supply"
                value={tokenSpec.options.initialSupply.toLocaleString()}
              />
            )}
            {tokenSpec.options?.maxSupply !== undefined && (
              <InfoRow
                label="Max Supply"
                value={
                  tokenSpec.options.maxSupply === 0
                    ? "Unlimited"
                    : tokenSpec.options.maxSupply.toLocaleString()
                }
              />
            )}
            <InfoRow
              label="Mintable"
              value={tokenSpec.options?.mintable ? "Yes" : "No"}
              valueColor={
                tokenSpec.options?.mintable ? "text-green-600" : "text-gray-600"
              }
            />
            <InfoRow
              label="Burnable"
              value={tokenSpec.options?.burnable ? "Yes" : "No"}
              valueColor={
                tokenSpec.options?.burnable ? "text-green-600" : "text-gray-600"
              }
            />
          </>
        )}

        {tokenSpec.tokenType === TokenType.NFT && (
          <>
            {tokenSpec.options?.baseURI && (
              <InfoRow
                label="Base URI"
                value={tokenSpec.options.baseURI}
                truncate
              />
            )}
            {tokenSpec.options?.maxSupply !== undefined && (
              <InfoRow
                label="Max Supply"
                value={
                  tokenSpec.options.maxSupply === 0
                    ? "Unlimited"
                    : tokenSpec.options.maxSupply.toLocaleString()
                }
              />
            )}
            <InfoRow
              label="Public Mint"
              value={tokenSpec.options?.publicMintEnabled ? "Enabled" : "Disabled"}
              valueColor={
                tokenSpec.options?.publicMintEnabled
                  ? "text-green-600"
                  : "text-gray-600"
              }
            />
          </>
        )}

        {tokenSpec.tokenType === TokenType.SBT && (
          <>
            {tokenSpec.options?.baseURI && (
              <InfoRow
                label="Base URI"
                value={tokenSpec.options.baseURI}
                truncate
              />
            )}
            <InfoRow
              label="Transferable"
              value="No (Soulbound)"
              valueColor="text-red-600"
            />
            <InfoRow
              label="Revokable"
              value={tokenSpec.options?.revokable ? "Yes" : "No"}
              valueColor={
                tokenSpec.options?.revokable ? "text-yellow-600" : "text-gray-600"
              }
            />
            <InfoRow
              label="One Per Address"
              value={tokenSpec.options?.onePerAddress ? "Yes" : "No"}
            />
          </>
        )}
      </div>
    </div>
  );
}

function InfoRow({
  label,
  value,
  valueColor = "text-gray-900",
  truncate = false,
}: {
  label: string;
  value: string;
  valueColor?: string;
  truncate?: boolean;
}) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-600">{label}</span>
      <span
        className={`text-sm font-medium ${valueColor} ${
          truncate ? "truncate max-w-[200px]" : ""
        }`}
        title={truncate ? value : undefined}
      >
        {value}
      </span>
    </div>
  );
}
