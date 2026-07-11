import express, { Request, Response, NextFunction } from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import apiRouter from "./server/routes";
import { connectDB } from "./server/db";

// Load environment variables from .env if present
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Attempt to establish initial database connection (MongoDB Atlas or Fallback Sandbox)
  try {
    await connectDB();
  } catch (error) {
    console.error("Database pre-connection failed:", error);
  }

  // 1. Production / Security Middlewares
  // Configure Helmet with exceptions for Vite dev script inclusions if we are in development
  const isProd = process.env.NODE_ENV === "production";
  
  if (isProd) {
    app.use(helmet());
  } else {
    // Relax CSP slightly in development to allow Vite's client injection scripts, web sockets, and hot module reloads
    app.use(
      helmet({
        contentSecurityPolicy: false,
        crossOriginEmbedderPolicy: false,
      })
    );
  }

  // CORS Configuration
  app.use(
    cors({
      origin: true, // Allow all origins for flexibility, or configure your front-end URL
      credentials: true,
    })
  );

  // Request Logging
  app.use(morgan(isProd ? "combined" : "dev"));

  // JSON and URL-encoded parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 2. Mount Full-Stack API Router
  app.use("/api", apiRouter);

  // 3. Centralized Error Handling Middleware
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("Unhandled Express Error:", err);
    res.status(err.status || 500).json({
      error: "Internal Server Error",
      message: err.message || "An unexpected error occurred on the server.",
      ...(isProd ? {} : { stack: err.stack }),
    });
  });

  // 4. Vite Dev Server Integration OR Static File Server Integration
  if (!isProd) {
    console.log("Loading Vite Dev Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite's dev middlewares so it handles Hot Module Replacement (if active) and serves assets
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production assets from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve Vite bundle static assets
    app.use(express.static(distPath));

    // Handle any client-side routing fallback (SPA routing)
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // 5. Start listening on Port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===================================================`);
    console.log(`🚀 Senior Developer Full-Stack Engine Running!`);
    console.log(`📡 URL: http://0.0.0.0:${PORT}`);
    console.log(`🌱 Mode: ${process.env.NODE_ENV || "development"}`);
    console.log(`===================================================`);
  });
}

// Fire up the full-stack server
startServer().catch((error) => {
  console.error("Critical error while booting full-stack server:", error);
  process.exit(1);
});
