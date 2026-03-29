import type { FastifyInstance } from "fastify";
import { verifyToken } from "../middlewares/auth.js";
import { updateVideoMetadata } from "../controllers/VideoController.js";

export async function videoRoutes(app: FastifyInstance): Promise<void> {
  app.post<{ Body: { jobId: string; title?: string; description?: string; tags?: string[]; category?: string } }>(
    "/video/metadata",
    { preHandler: [verifyToken] },
    updateVideoMetadata
  );
}
