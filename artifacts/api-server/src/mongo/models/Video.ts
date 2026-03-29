import mongoose, { Schema, Document, Model } from "mongoose";

export interface IVideo extends Document {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  playlistUrl: string;
  videoUrl: string;
  duration: number;
  viewCount: number;
  likeCount: number;
  shareCount: number;
  commentCount: number;
  category?: string;
  tags: string[];
  channelId: mongoose.Types.ObjectId;
  seriesId?: mongoose.Types.ObjectId;
  episodeNumber?: number;
  sessionNumber?: number;
  trendingScore: number;
  createdAt: Date;
}

const VideoSchema = new Schema<IVideo>(
  {
    title: { type: String, required: true },
    description: String,
    thumbnailUrl: String,
    playlistUrl: { type: String, required: true },
    videoUrl: { type: String, required: true },
    duration: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    likeCount: { type: Number, default: 0 },
    shareCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    category: String,
    tags: [{ type: String }],
    channelId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    seriesId: { type: Schema.Types.ObjectId, ref: "Series" },
    episodeNumber: Number,
    sessionNumber: Number,
    trendingScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

VideoSchema.index({ channelId: 1 });
VideoSchema.index({ category: 1 });
VideoSchema.index({ tags: 1 });
VideoSchema.index({ createdAt: -1 });
VideoSchema.index({ viewCount: -1 });
VideoSchema.index({ trendingScore: -1 });
VideoSchema.index({ seriesId: 1 });
VideoSchema.index({ trendingScore: -1, createdAt: -1 });
VideoSchema.index({ title: "text", description: "text", tags: "text" });

export const Video: Model<IVideo> = mongoose.models.Video || mongoose.model<IVideo>("Video", VideoSchema);
