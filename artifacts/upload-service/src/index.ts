import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import mongoose from "mongoose";
import { config } from "./config/index.js";
import { uploadRoutes } from "./routes/upload.js";
import { videoRoutes } from "./routes/video.js";
import { registerVideoProcessingJob } from "./jobs/processVideo.js";
import { mkdirSync, existsSync } from "fs";
import pino from "pino";

const logger = pino({
  name: "upload-service",
  ...(process.env.NODE_ENV !== "production"
    ? { transport: { target: "pino-pretty", options: { colorize: true } } }
    : {}),
});

async function bootstrap() {
  [config.tmpDir, config.hlsOutputDir].forEach((dir) => {
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  });

  if (!config.mongoUri) {
    logger.warn("MONGODB_URI not set — MongoDB features will be unavailable");
  } else {
    try {
      await mongoose.connect(config.mongoUri, {
        dbName: config.mongoDb,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      });
      logger.info("MongoDB connected");
    } catch (err) {
      logger.error({ err }, "MongoDB connection failed — continuing without DB");
    }
  }

  registerVideoProcessingJob();
  logger.info("Job queue initialized");

  const app = Fastify({ logger: false });

  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  await app.register(multipart, {
    limits: {
      fileSize: config.maxFileSizeBytes,
      files: 1,
      fields: 10,
    },
  });

  app.get("/health", async () => ({
    status: "ok",
    service: "blh-upload-service",
    timestamp: new Date().toISOString(),
    mongo: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    queue: { size: 0, active: 0 },
  }));

  await app.register(uploadRoutes);
  await app.register(videoRoutes);

  app.setErrorHandler((err, _req, reply) => {
    logger.error({ err }, "Unhandled error");
    reply.status(err.statusCode ?? 500).send({
      error: err.message ?? "Internal server error",
    });
  });

  await app.listen({ port: config.port, host: config.host });
  logger.info(`Upload service listening on port ${config.port}`);
}

bootstrap().catch((err) => {
  logger.error({ err }, "Failed to start upload service");
  process.exit(1);
});
