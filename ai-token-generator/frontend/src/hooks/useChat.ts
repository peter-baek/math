import { useState, useEffect, useCallback } from "react";
import { chatApi } from "../services/api";
import { Message, TokenSpec } from "../types/token";

export function useChat() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tokenSpec, setTokenSpec] = useState<Partial<TokenSpec>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  // Start a new chat session
  const startSession = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { sessionId: newSessionId, greeting } = await chatApi.startSession();

      setSessionId(newSessionId);
      setMessages([
        {
          role: "assistant",
          content: greeting,
          timestamp: new Date().toISOString(),
        },
      ]);
      setTokenSpec({});
      setIsCompleted(false);
    } catch (err: any) {
      setError(err.message || "Failed to start session");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Send a message
  const sendMessage = useCallback(
    async (content: string) => {
      if (!sessionId || !content.trim()) return;

      try {
        setIsLoading(true);
        setError(null);

        // Add user message to UI immediately
        const userMessage: Message = {
          role: "user",
          content,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, userMessage]);

        // Send to API
        const { response, tokenSpec: updatedSpec, completed } = await chatApi.sendMessage(
          sessionId,
          content
        );

        // Add assistant response
        const assistantMessage: Message = {
          role: "assistant",
          content: response,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Update token spec if provided
        if (updatedSpec) {
          setTokenSpec((prev) => ({ ...prev, ...updatedSpec }));
        }

        setIsCompleted(completed);
      } catch (err: any) {
        setError(err.message || "Failed to send message");

        // Add error message to chat
        const errorMessage: Message = {
          role: "assistant",
          content: `Sorry, I encountered an error: ${err.message}. Please try again.`,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId]
  );

  // Reset the chat
  const resetChat = useCallback(async () => {
    if (sessionId) {
      try {
        await chatApi.deleteSession(sessionId);
      } catch (err) {
        console.error("Failed to delete session:", err);
      }
    }

    setSessionId(null);
    setMessages([]);
    setTokenSpec({});
    setIsCompleted(false);
    setError(null);

    // Start a new session
    await startSession();
  }, [sessionId, startSession]);

  // Initialize on mount
  useEffect(() => {
    startSession();
  }, []);

  return {
    sessionId,
    messages,
    tokenSpec,
    isLoading,
    error,
    isCompleted,
    sendMessage,
    resetChat,
  };
}
