import React, { useState } from "react";
import Head from "next/head";
import { useChat } from "../hooks/useChat";
import ChatInterface from "../components/ChatInterface";
import TokenSummaryCard from "../components/TokenSummaryCard";
import { tokenApi } from "../services/api";
import {
  RefreshCw,
  Download,
  CheckCircle,
  Rocket,
  Code,
  Shield,
} from "lucide-react";

export default function Home() {
  const {
    messages,
    tokenSpec,
    isLoading,
    error,
    isCompleted,
    sendMessage,
    resetChat,
  } = useChat();

  const [generatedContract, setGeneratedContract] = useState<any>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [deploymentResult, setDeploymentResult] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);

  const handleGenerateContract = async () => {
    if (!isCompleted || !tokenSpec.tokenType) return;

    try {
      setIsGenerating(true);
      const result = await tokenApi.designToken(tokenSpec as any);
      setGeneratedContract(result.contract);
      alert("Contract generated successfully! Check the console for details.");
      console.log("Generated Contract:", result.contract);
    } catch (err: any) {
      alert(`Failed to generate contract: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleValidateContract = async () => {
    if (!generatedContract) return;

    try {
      setIsValidating(true);
      const result = await tokenApi.validateContract(
        generatedContract.contractCode
      );
      setValidationResult(result.validation);
      alert(
        `Validation ${result.validation.isValid ? "passed" : "failed"}! Check console for details.`
      );
      console.log("Validation Result:", result.validation);
    } catch (err: any) {
      alert(`Failed to validate contract: ${err.message}`);
    } finally {
      setIsValidating(false);
    }
  };

  const handleDeployContract = async () => {
    if (!generatedContract) return;

    const network = prompt(
      "Enter network (sepolia, avalanche, localhost):",
      "localhost"
    );

    if (!network) return;

    try {
      setIsDeploying(true);
      const result = await tokenApi.deployContract(generatedContract, network);
      setDeploymentResult(result.deployment);
      alert(
        `Contract deployed successfully!\nAddress: ${result.deployment.contractAddress}\nNetwork: ${result.deployment.network}`
      );
      console.log("Deployment Result:", result.deployment);
    } catch (err: any) {
      alert(`Failed to deploy contract: ${err.message}`);
    } finally {
      setIsDeploying(false);
    }
  };

  const handleDownloadContract = () => {
    if (!generatedContract) return;

    const blob = new Blob([generatedContract.contractCode], {
      type: "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${generatedContract.contractName}.sol`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Head>
        <title>AI Token Generator - Create Tokens with AI</title>
        <meta
          name="description"
          content="Generate custom blockchain tokens (FT, NFT, SBT) through AI-powered conversation"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="h-screen flex flex-col bg-gray-100">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  AI Token Generator
                </h1>
                <p className="text-sm text-gray-500">
                  Create blockchain tokens with AI
                </p>
              </div>
            </div>

            <button
              onClick={resetChat}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>New Chat</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full max-w-7xl mx-auto flex gap-6 p-6">
            {/* Chat Area - 2/3 width */}
            <div className="flex-1 bg-white rounded-xl shadow-lg overflow-hidden">
              <ChatInterface
                messages={messages}
                onSendMessage={sendMessage}
                isLoading={isLoading}
              />
            </div>

            {/* Sidebar - 1/3 width */}
            <div className="w-96 flex flex-col gap-4 overflow-y-auto">
              {/* Token Summary */}
              <TokenSummaryCard
                tokenSpec={tokenSpec}
                isComplete={isCompleted}
              />

              {/* Actions */}
              {isCompleted && (
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Actions
                  </h3>

                  <div className="space-y-3">
                    <button
                      onClick={handleGenerateContract}
                      disabled={isGenerating || !!generatedContract}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 text-white rounded-lg transition-colors"
                    >
                      <Code className="w-5 h-5" />
                      <span>
                        {isGenerating
                          ? "Generating..."
                          : generatedContract
                          ? "Contract Generated"
                          : "Generate Contract"}
                      </span>
                    </button>

                    {generatedContract && (
                      <>
                        <button
                          onClick={handleValidateContract}
                          disabled={isValidating}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white rounded-lg transition-colors"
                        >
                          <Shield className="w-5 h-5" />
                          <span>
                            {isValidating ? "Validating..." : "Validate Contract"}
                          </span>
                        </button>

                        <button
                          onClick={handleDownloadContract}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                        >
                          <Download className="w-5 h-5" />
                          <span>Download Contract</span>
                        </button>

                        <button
                          onClick={handleDeployContract}
                          disabled={isDeploying}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 text-white rounded-lg transition-colors"
                        >
                          <Rocket className="w-5 h-5" />
                          <span>
                            {isDeploying ? "Deploying..." : "Deploy to Blockchain"}
                          </span>
                        </button>
                      </>
                    )}
                  </div>

                  {validationResult && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="font-semibold">Validation Result</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Status:{" "}
                        {validationResult.isValid ? (
                          <span className="text-green-600 font-semibold">
                            Passed
                          </span>
                        ) : (
                          <span className="text-red-600 font-semibold">
                            Failed
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Errors: {validationResult.errors?.length || 0}
                      </p>
                      <p className="text-sm text-gray-600">
                        Warnings: {validationResult.warnings?.length || 0}
                      </p>
                    </div>
                  )}

                  {deploymentResult?.success && (
                    <div className="mt-4 p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="font-semibold">Deployed!</span>
                      </div>
                      <p className="text-xs text-gray-600 break-all">
                        Address: {deploymentResult.contractAddress}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        Network: {deploymentResult.network}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Info Card */}
              <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl shadow-lg p-6 border border-primary-200">
                <h3 className="text-lg font-semibold text-primary-900 mb-3">
                  How it works
                </h3>
                <ol className="space-y-2 text-sm text-primary-800">
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">1.</span>
                    <span>Chat with AI about your token requirements</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">2.</span>
                    <span>AI generates a secure smart contract</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">3.</span>
                    <span>Validate and review the contract</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">4.</span>
                    <span>Deploy to your chosen blockchain</span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
