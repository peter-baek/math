import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";

// Import routes
import tokenRoutes from "./api/token";
import chatRoutes from "./api/chat";

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// ========== Middleware ==========

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

app.use("/api/", limiter);

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ========== Routes ==========

// Health check
app.get("/", (req: Request, res: Response) => {
  res.json({
    service: "AI Token Generator API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      token: "/api/token",
      chat: "/api/chat",
    },
  });
});

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/token", tokenRoutes);
app.use("/api/chat", chatRoutes);

// ========== Error Handling ==========

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
    path: req.path,
  });
});

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Error:", err);

  res.status(500).json({
    success: false,
    error: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ========== Server Start ==========

app.listen(PORT, () => {
  console.log("========================================");
  console.log("🚀 AI Token Generator API");
  console.log("========================================");
  console.log(`📍 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}`);
  console.log("========================================");
  console.log("\n📡 Available Endpoints:");
  console.log("  - GET  /              Service info");
  console.log("  - GET  /health        Health check");
  console.log("  - POST /api/token/design      Generate contract");
  console.log("  - POST /api/token/validate    Validate contract");
  console.log("  - POST /api/token/deploy      Deploy contract");
  console.log("  - POST /api/chat/start        Start chat session");
  console.log("  - POST /api/chat/message      Send chat message");
  console.log("========================================\n");
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT signal received: closing HTTP server");
  process.exit(0);
});

export default app;
