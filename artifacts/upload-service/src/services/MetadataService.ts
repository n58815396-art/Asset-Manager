import mongoose from "mongoose";
import pino from "pino";

const logger = pino({ name: "metadata-service" });

const VideoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    thumbnailUrl: String,
    playlistUrl: { type: String, required: true },
    videoUrl: String,
    duration: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    likeCount: { type: Number, default: 0 },
    shareCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    category: String,
    tags: [String],
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    seriesId: { type: mongoose.Schema.Types.ObjectId, ref: "Series" },
    episodeNumber: Number,
    sessionNumber: Number,
    trendingScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ShortSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    thumbnailUrl: String,
    playlistUrl: { type: String, required: true },
    videoUrl: String,
    duration: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    likeCount: { type: Number, default: 0 },
    shareCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    musicTitle: String,
    tags: [String],
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    seriesId: { type: mongoose.Schema.Types.ObjectId, ref: "Series" },
    partNumber: Number,
    trendingScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const VideoModel = mongoose.models.Video || mongoose.model("Video", VideoSchema);
const ShortModel = mongoose.models.Short || mongoose.model("Short", ShortSchema);

export interface VideoMetadata {
  title: string;
  description?: string;
  tags?: string[];
  category?: string;
  userId: string;
  playlistUrl: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  duration: number;
  videoType: "short" | "long";
  seriesId?: string;
  episodeNumber?: number;
  sessionNumber?: number;
  partNumber?: number;
  musicTitle?: string;
}

export class MetadataService {
  async saveVideo(meta: VideoMetadata): Promise<string> {
    if (meta.videoType === "short") {
      const doc = await ShortModel.create({
        title: meta.title,
        description: meta.description,
        tags: meta.tags ?? [],
        thumbnailUrl: meta.thumbnailUrl,
        playlistUrl: meta.playlistUrl,
        videoUrl: meta.videoUrl ?? meta.playlistUrl,
        duration: meta.duration,
        channelId: mongoose.Types.ObjectId.isValid(meta.userId)
          ? new mongoose.Types.ObjectId(meta.userId)
          : undefined,
        seriesId: meta.seriesId ? new mongoose.Types.ObjectId(meta.seriesId) : undefined,
        partNumber: meta.partNumber,
        musicTitle: meta.musicTitle,
      });
      logger.info({ videoId: String(doc._id), type: "short" }, "Short metadata saved");
      return String(doc._id);
    }

    const doc = await VideoModel.create({
      title: meta.title,
      description: meta.description,
      tags: meta.tags ?? [],
      category: meta.category,
      thumbnailUrl: meta.thumbnailUrl,
      playlistUrl: meta.playlistUrl,
      videoUrl: meta.videoUrl ?? meta.playlistUrl,
      duration: meta.duration,
      channelId: mongoose.Types.ObjectId.isValid(meta.userId)
        ? new mongoose.Types.ObjectId(meta.userId)
        : undefined,
      seriesId: meta.seriesId ? new mongoose.Types.ObjectId(meta.seriesId) : undefined,
      episodeNumber: meta.episodeNumber,
      sessionNumber: meta.sessionNumber,
    });
    logger.info({ videoId: String(doc._id), type: "long" }, "Video metadata saved");
    return String(doc._id);
  }
}

export const metadataService = new MetadataService();
