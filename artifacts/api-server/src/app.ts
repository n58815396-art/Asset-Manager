import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { createProxyMiddleware } from "http-proxy-middleware";
import router from "./routes";
import { logger } from "./lib/logger";
import { connectMongo } from "./mongo/connection";

const app: Express = express();

connectMongo().catch((err) => {
  logger.error({ err }, "Failed to connect to MongoDB");
  process.exit(1);
});

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const UPLOAD_SERVICE_URL = `http://localhost:${process.env.UPLOAD_SERVICE_PORT ?? "8008"}`;

app.use(
  createProxyMiddleware({
    target: UPLOAD_SERVICE_URL,
    changeOrigin: true,
    pathFilter: ["/api/upload", "/api/video/metadata"],
    pathRewrite: { "^/api": "" },
    on: {
      error: (err, _req, res) => {
        logger.error({ err }, "Upload service proxy error");
        if (!("headersSent" in res && res.headersSent)) {
          (res as import("express").Response).status(502).json({ error: "Upload service unavailable" });
        }
      },
    },
  })
);

app.use("/api", router);

export default app;
