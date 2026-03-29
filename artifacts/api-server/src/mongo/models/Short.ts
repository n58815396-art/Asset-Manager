import mongoose, { Schema, Document, Model } from "mongoose";

export interface IShort extends Document {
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
  musicTitle?: string;
  tags: string[];
  channelId: mongoose.Types.ObjectId;
  seriesId?: mongoose.Types.ObjectId;
  partNumber?: number;
  trendingScore: number;
  createdAt: Date;
}

const ShortSchema = new Schema<IShort>(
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
    musicTitle: String,
    tags: [{ type: String }],
    channelId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    seriesId: { type: Schema.Types.ObjectId, ref: "Series" },
    partNumber: Number,
    trendingScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ShortSchema.index({ channelId: 1 });
ShortSchema.index({ tags: 1 });
ShortSchema.index({ createdAt: -1 });
ShortSchema.index({ viewCount: -1 });
ShortSchema.index({ trendingScore: -1 });
ShortSchema.index({ seriesId: 1 });
ShortSchema.index({ trendingScore: -1, createdAt: -1 });
ShortSchema.index({ title: "text", description: "text", tags: "text" });

export const Short: Model<IShort> = mongoose.models.Short || mongoose.model<IShort>("Short", ShortSchema);
