import path from "path";
import { mkdirSync, existsSync } from "fs";
import { config } from "../config/index.js";
import { probeVideo, convertToHLS, extractThumbnail } from "../utils/ffmpeg.js";
import { cdnService } from "../services/CDNService.js";
import { metadataService } from "../services/MetadataService.js";
import { cleanupJob } from "../utils/cleanup.js";
import { UploadJob } from "../models/UploadJob.js";
import pino from "pino";

const logger = pino({ name: "video-processor" });

export interface ProcessVideoPayload {
  jobId: string;
  tempPath: string;
  userId: string;
  metadata?: {
    title?: string;
    description?: string;
    tags?: string[];
    category?: string;
    seriesId?: string;
    episodeNumber?: number;
    sessionNumber?: number;
    partNumber?: number;
    musicTitle?: string;
  };
}

async function updateJob(jobId: string, updates: Record<string, unknown>) {
  await UploadJob.findOneAndUpdate({ jobId }, { $set: updates });
}

export async function processVideo(payload: ProcessVideoPayload): Promise<void> {
  const { jobId, tempPath, userId, metadata } = payload;
  const hlsOutputDir = path.join(config.hlsOutputDir, jobId);

  try {
    await updateJob(jobId, { status: "validating", progress: 5 });

    if (!existsSync(tempPath)) {
      throw new Error(`Temp file not found: ${tempPath}`);
    }

    await updateJob(jobId, { status: "processing", progress: 15 });
    logger.info({ jobId }, "Probing video");
    const info = await probeVideo(tempPath);
    const videoType = info.duration <= config.shortDurationThresholdSecs ? "short" : "long";
    logger.info({ jobId, duration: info.duration, videoType }, "Video probed");

    await updateJob(jobId, { videoType, duration: info.duration, progress: 20 });

    if (!existsSync(hlsOutputDir)) mkdirSync(hlsOutputDir, { recursive: true });

    logger.info({ jobId }, "Starting HLS conversion");
    const hlsResult = await convertToHLS(tempPath, hlsOutputDir, async (pct) => {
      const progress = 20 + Math.round(pct * 0.5);
      await UploadJob.findOneAndUpdate({ jobId }, { $set: { progress } });
    });
    await updateJob(jobId, { hlsPath: hlsResult.outputDir, progress: 70 });

    logger.info({ jobId }, "Extracting thumbnail");
    const thumbDir = path.join(config.tmpDir, `thumb-${jobId}`);
    const thumbPath = await extractThumbnail(tempPath, thumbDir);
    await updateJob(jobId, { thumbnailPath: thumbPath, progress: 78 });

    await updateJob(jobId, { status: "uploading", progress: 80 });
    logger.info({ jobId }, "Uploading HLS to CDN");

    const [playlistUrl, thumbnailUrl] = await Promise.all([
      cdnService.uploadHLSDirectory(hlsResult.outputDir, jobId),
      cdnService.uploadThumbnail(thumbPath, jobId),
    ]);
    await updateJob(jobId, { playlistUrl, thumbnailUrl, progress: 92 });

    logger.info({ jobId }, "Saving metadata to MongoDB");
    const title = metadata?.title ?? path.basename(tempPath, path.extname(tempPath));
    const videoId = await metadataService.saveVideo({
      title,
      description: metadata?.description,
      tags: metadata?.tags,
      category: metadata?.category,
      userId,
      playlistUrl,
      videoUrl: playlistUrl,
      thumbnailUrl,
      duration: info.duration,
      videoType,
      seriesId: metadata?.seriesId,
      episodeNumber: metadata?.episodeNumber,
      sessionNumber: metadata?.sessionNumber,
      partNumber: metadata?.partNumber,
      musicTitle: metadata?.musicTitle,
    });

    await updateJob(jobId, { status: "completed", progress: 100, videoId });
    logger.info({ jobId, videoId, videoType }, "Processing complete");

    logger.info({ jobId }, "Cleaning up temp files");
    await cleanupJob(tempPath, hlsOutputDir);
    await cleanupJob(thumbDir);

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.error({ jobId, err: msg }, "Processing failed");
    await updateJob(jobId, { status: "failed", errorMessage: msg });
    await cleanupJob(tempPath, hlsOutputDir);
    throw err;
  }
}
