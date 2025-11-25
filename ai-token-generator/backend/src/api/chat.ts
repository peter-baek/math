import { Router, Request, Response } from "express";
import { LLMService } from "../services/llmService";
import { ConversationMessage, ConversationState } from "../types/token";
import { v4 as uuidv4 } from "uuid";

const router = Router();

const llmService = new LLMService();

// In-memory session storage (in production, use Redis or database)
const sessions = new Map<string, ConversationState>();

/**
 * POST /api/chat/start
 *
 * Start a new conversation session
 *
 * Response:
 * {
 *   "sessionId": "...",
 *   "greeting": "..."
 * }
 */
router.post("/start", async (req: Request, res: Response) => {
  try {
    const sessionId = uuidv4();
    const greeting = llmService.getGreeting();

    const session: ConversationState = {
      sessionId,
      currentStep: 0,
      tokenSpec: {},
      messages: [
        {
          role: "assistant",
          content: greeting,
          timestamp: new Date().toISOString(),
        },
      ],
      completed: false,
    };

    sessions.set(sessionId, session);

    res.json({
      success: true,
      sessionId,
      greeting,
    });
  } catch (error: any) {
    console.error("Chat start error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to start chat session",
    });
  }
});

/**
 * POST /api/chat/message
 *
 * Send a message in the conversation
 *
 * Request body:
 * {
 *   "sessionId": "...",
 *   "message": "..."
 * }
 *
 * Response:
 * {
 *   "response": "...",
 *   "tokenSpec": { ... } (if extraction successful)
 * }
 */
router.post("/message", async (req: Request, res: Response) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({
        success: false,
        error: "Missing sessionId or message",
      });
    }

    const session = sessions.get(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Session not found. Please start a new session.",
      });
    }

    // Add user message to history
    const userMessage: ConversationMessage = {
      role: "user",
      content: message,
      timestamp: new Date().toISOString(),
    };

    session.messages.push(userMessage);

    // Get AI response
    const { response, tokenSpec } = await llmService.chat(
      session.messages,
      message
    );

    // Add assistant response to history
    const assistantMessage: ConversationMessage = {
      role: "assistant",
      content: response,
      timestamp: new Date().toISOString(),
    };

    session.messages.push(assistantMessage);

    // Update token spec if extracted
    if (tokenSpec) {
      session.tokenSpec = { ...session.tokenSpec, ...tokenSpec };

      // Check if spec is complete
      const validation = llmService.validateTokenSpec(session.tokenSpec);
      if (validation.isComplete) {
        session.completed = true;
      }
    }

    // Update session
    sessions.set(sessionId, session);

    res.json({
      success: true,
      response,
      tokenSpec: session.tokenSpec,
      completed: session.completed,
      sessionId,
    });
  } catch (error: any) {
    console.error("Chat message error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to process message",
    });
  }
});

/**
 * GET /api/chat/session/:sessionId
 *
 * Get conversation session state
 */
router.get("/session/:sessionId", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const session = sessions.get(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Session not found",
      });
    }

    res.json({
      success: true,
      session,
    });
  } catch (error: any) {
    console.error("Get session error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to get session",
    });
  }
});

/**
 * POST /api/chat/validate-spec
 *
 * Validate token specification completeness
 */
router.post("/validate-spec", async (req: Request, res: Response) => {
  try {
    const { tokenSpec } = req.body;

    if (!tokenSpec) {
      return res.status(400).json({
        success: false,
        error: "Missing tokenSpec",
      });
    }

    const validation = llmService.validateTokenSpec(tokenSpec);
    const summary = validation.isComplete
      ? llmService.generateSummary(tokenSpec as any)
      : "";

    res.json({
      success: true,
      validation,
      summary,
    });
  } catch (error: any) {
    console.error("Validate spec error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to validate spec",
    });
  }
});

/**
 * DELETE /api/chat/session/:sessionId
 *
 * Delete a conversation session
 */
router.delete("/session/:sessionId", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    sessions.delete(sessionId);

    res.json({
      success: true,
      message: "Session deleted",
    });
  } catch (error: any) {
    console.error("Delete session error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to delete session",
    });
  }
});

export default router;
