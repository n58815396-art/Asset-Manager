import type { FastifyRequest, FastifyReply } from "fastify";
import type { MultipartFile } from "@fastify/multipart";
import fs from "fs";
import path from "path";
import { existsSync, mkdirSync } from "fs";
import { randomUUID } from "crypto";
import { config } from "../config/index.js";
import { UploadJob } from "../models/UploadJob.js";
import { enqueueVideoJob } from "../jobs/processVideo.js";
import { getUserId } from "../middlewares/auth.js";
import pino from "pino";

const logger = pino({ name: "upload-controller" });

function ensureTmpDir() {
  if (!existsSync(config.tmpDir)) mkdirSync(config.tmpDir, { recursive: true });
}

export async function handleUpload(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  ensureTmpDir();

  const userId = getUserId(request);
  const jobId = randomUUID();
  let tempPath = "";
  let originalFilename = "upload";
  let metadata: Record<string, unknown> = {};

  try {
    const parts = (request as FastifyRequest & { parts(): AsyncIterable<{ type: string; file?: NodeJS.ReadableStream; filename?: string; fieldname?: string; value?: string; mimetype?: string }> }).parts();

    let fileWritten = false;

    for await (const part of parts) {
      if (part.type === "file" && part.file) {
        const file = part as { file: NodeJS.ReadableStream; filename?: string; fieldname?: string; mimetype?: string };

        if (!config.allowedFormats.includes(file.mimetype ?? "")) {
          reply.status(400).send({
            error: `Unsupported format: ${file.mimetype}. Allowed: ${config.allowedFormats.join(", ")}`,
          });
          return;
        }

        originalFilename = file.filename ?? "upload.mp4";
        const ext = path.extname(originalFilename) || ".mp4";
        tempPath = path.join(config.tmpDir, `${jobId}${ext}`);

        await new Promise<void>((resolve, reject) => {
          const writeStream = fs.createWriteStream(tempPath);
          let bytesWritten = 0;

          file.file.on("data", (chunk: Buffer) => {
            bytesWritten += chunk.length;
            if (bytesWritten > config.maxFileSizeBytes) {
              writeStream.destroy();
              file.file.destroy();
              reject(new Error(`File too large. Max size: ${config.maxFileSizeBytes} bytes`));
            }
          });

          file.file.pipe(writeStream);
          writeStream.on("finish", resolve);
          writeStream.on("error", reject);
        });

        fileWritten = true;
      } else if (part.type === "field" && (part as { type: string; fieldname?: string; value?: string }).fieldname === "metadata") {
        try {
          metadata = JSON.parse((part as { type: string; value?: string }).value ?? "{}");
        } catch {
          // ignore bad JSON
        }
      }
    }

    if (!fileWritten || !tempPath) {
      reply.status(400).send({ error: "No video file provided" });
      return;
    }

    const job = await UploadJob.create({
      jobId,
      userId,
      originalFilename,
      tempPath,
      status: "pending",
      progress: 0,
      metadata: {
        title: (metadata.title as string) ?? path.basename(originalFilename, path.extname(originalFilename)),
        description: metadata.description as string | undefined,
        tags: metadata.tags as string[] | undefined,
        category: metadata.category as string | undefined,
        seriesId: metadata.seriesId as string | undefined,
        episodeNumber: metadata.episodeNumber as number | undefined,
        sessionNumber: metadata.sessionNumber as number | undefined,
        partNumber: metadata.partNumber as number | undefined,
        musicTitle: metadata.musicTitle as string | undefined,
      },
    });

    logger.info({ jobId, userId, originalFilename }, "Upload received, enqueuing processing");

    await enqueueVideoJob({
      jobId,
      tempPath,
      userId,
      metadata: job.metadata as Record<string, unknown>,
    });

    reply.status(202).send({
      jobId,
      status: "pending",
      message: "Video uploaded and queued for processing",
      statusUrl: `/upload/status/${jobId}`,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.error({ err: msg, jobId }, "Upload failed");

    if (tempPath && existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    if (jobId) {
      await UploadJob.findOneAndUpdate({ jobId }, { $set: { status: "failed", errorMessage: msg } });
    }

    reply.status(500).send({ error: msg });
  }
}

export async function getUploadStatus(
  request: FastifyRequest<{ Params: { jobId: string } }>,
  reply: FastifyReply
): Promise<void> {
  const { jobId } = request.params;
  const job = await UploadJob.findOne({ jobId }).lean();

  if (!job) {
    reply.status(404).send({ error: "Job not found" });
    return;
  }

  reply.send({
    jobId: job.jobId,
    status: job.status,
    progress: job.progress,
    videoType: job.videoType,
    duration: job.duration,
    playlistUrl: job.playlistUrl,
    thumbnailUrl: job.thumbnailUrl,
    videoId: job.videoId,
    errorMessage: job.errorMessage,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  });
}

export async function listUserJobs(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const userId = getUserId(request);
  const jobs = await UploadJob.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  reply.send({
    jobs: jobs.map((j) => ({
      jobId: j.jobId,
      status: j.status,
      progress: j.progress,
      videoType: j.videoType,
      originalFilename: j.originalFilename,
      videoId: j.videoId,
      createdAt: j.createdAt,
    })),
  });
}
