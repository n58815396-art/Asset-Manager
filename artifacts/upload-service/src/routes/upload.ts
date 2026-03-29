import type { FastifyInstance } from "fastify";
import { verifyToken } from "../middlewares/auth.js";
import {
  handleUpload,
  getUploadStatus,
  listUserJobs,
} from "../controllers/UploadController.js";

export async function uploadRoutes(app: FastifyInstance): Promise<void> {
  app.post(
    "/upload",
    { preHandler: [verifyToken] },
    handleUpload
  );

  app.get<{ Params: { jobId: string } }>(
    "/upload/status/:jobId",
    { preHandler: [verifyToken] },
    getUploadStatus
  );

  app.get(
    "/upload/jobs",
    { preHandler: [verifyToken] },
    listUserJobs
  );
}
