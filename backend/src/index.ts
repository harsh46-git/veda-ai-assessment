import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { createServer } from "http";
import { config } from "./config";
import { connectMongo } from "./services/mongo";
import { initSocketServer } from "./services/socketEmitter";
import { startWorker } from "./workers/generationWorker";
import assignmentsRouter from "./routes/assignments";

async function bootstrap() {
  // 1. Connect to MongoDB
  await connectMongo();

  // 2. Build Express app
  const app = express();
  app.use(
    cors({
      origin: [
        config.frontendUrl,
        "http://localhost:3000",
        "http://localhost:5173",
      ],
      credentials: true,
    })
  );
  app.use(express.json({ limit: "10mb" }));

  // Request logger
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });

  // Health
  app.get("/health", (_req, res) =>
    res.json({
      status: "ok",
      time: new Date().toISOString(),
      env: config.nodeEnv,
    })
  );

  // API routes
  app.use("/api/assignments", assignmentsRouter);

  // 404
  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Global error handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error("[error]", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  });

  // 3. HTTP server + Socket.io
  const httpServer = createServer(app);
  initSocketServer(httpServer);

  // 4. Start BullMQ worker in-process
  //    (In production on Render, you could split this into a separate service,
  //     but a single-service deployment is simpler for the assignment.)
  startWorker();
  console.log("[server] BullMQ worker started in-process");

  // 5. Listen
  httpServer.listen(config.port, () => {
    console.log(
      `[server] VedaAI API listening on http://localhost:${config.port}`
    );
    console.log(`[server] Frontend URL: ${config.frontendUrl}`);
  });

  // Graceful shutdown
  const shutdown = (signal: string) => {
    console.log(`[server] received ${signal}, shutting down...`);
    httpServer.close(() => {
      console.log("[server] http closed");
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000);
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch((err) => {
  console.error("[fatal]", err);
  process.exit(1);
});
