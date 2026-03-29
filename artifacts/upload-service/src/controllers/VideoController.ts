import type { FastifyRequest, FastifyReply } from "fastify";
import mongoose from "mongoose";
import { UploadJob } from "../models/UploadJob.js";
import { getUserId } from "../middlewares/auth.js";
import pino from "pino";

const logger = pino({ name: "video-controller" });

interface UpdateMetadataBody {
  jobId: string;
  title?: string;
  description?: string;
  tags?: string[];
  category?: string;
  seriesId?: string;
  episodeNumber?: number;
  sessionNumber?: number;
  partNumber?: number;
  musicTitle?: string;
}

export async function updateVideoMetadata(
  request: FastifyRequest<{ Body: UpdateMetadataBody }>,
  reply: FastifyReply
): Promise<void> {
  const { jobId, ...fields } = request.body;
  const userId = getUserId(request);

  if (!jobId) {
    reply.status(400).send({ error: "jobId is required" });
    return;
  }

  const job = await UploadJob.findOne({ jobId, userId });
  if (!job) {
    reply.status(404).send({ error: "Job not found or unauthorized" });
    return;
  }

  const metadataUpdate: Record<string, unknown> = {};
  if (fields.title !== undefined) metadataUpdate["metadata.title"] = fields.title;
  if (fields.description !== undefined) metadataUpdate["metadata.description"] = fields.description;
  if (fields.tags !== undefined) metadataUpdate["metadata.tags"] = fields.tags;
  if (fields.category !== undefined) metadataUpdate["metadata.category"] = fields.category;
  if (fields.seriesId !== undefined) metadataUpdate["metadata.seriesId"] = fields.seriesId;
  if (fields.episodeNumber !== undefined) metadataUpdate["metadata.episodeNumber"] = fields.episodeNumber;
  if (fields.sessionNumber !== undefined) metadataUpdate["metadata.sessionNumber"] = fields.sessionNumber;
  if (fields.partNumber !== undefined) metadataUpdate["metadata.partNumber"] = fields.partNumber;
  if (fields.musicTitle !== undefined) metadataUpdate["metadata.musicTitle"] = fields.musicTitle;

  await UploadJob.findOneAndUpdate({ jobId }, { $set: metadataUpdate });

  if (job.videoId) {
    const VideoModel = mongoose.models.Video || mongoose.model("Video", new mongoose.Schema({}, { strict: false }));
    const ShortModel = mongoose.models.Short || mongoose.model("Short", new mongoose.Schema({}, { strict: false }));

    const updateFields: Record<string, unknown> = {};
    if (fields.title) updateFields.title = fields.title;
    if (fields.description !== undefined) updateFields.description = fields.description;
    if (fields.tags !== undefined) updateFields.tags = fields.tags;
    if (fields.category !== undefined) updateFields.category = fields.category;

    if (job.videoType === "short") {
      if (fields.musicTitle) updateFields.musicTitle = fields.musicTitle;
      await ShortModel.findByIdAndUpdate(job.videoId, { $set: updateFields });
    } else {
      if (fields.episodeNumber !== undefined) updateFields.episodeNumber = fields.episodeNumber;
      if (fields.sessionNumber !== undefined) updateFields.sessionNumber = fields.sessionNumber;
      await VideoModel.findByIdAndUpdate(job.videoId, { $set: updateFields });
    }
    logger.info({ jobId, videoId: job.videoId }, "Metadata updated in video collection");
  }

  reply.send({ success: true, jobId, updated: Object.keys(metadataUpdate) });
}
