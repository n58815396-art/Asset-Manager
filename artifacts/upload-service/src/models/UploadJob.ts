import mongoose, { Schema, Document, Model } from "mongoose";

export type JobStatus = "pending" | "validating" | "processing" | "uploading" | "completed" | "failed";
export type VideoType = "short" | "long";

export interface IUploadJob extends Document {
  jobId: string;
  userId: string;
  originalFilename: string;
  tempPath: string;
  status: JobStatus;
  progress: number;
  videoType?: VideoType;
  duration?: number;
  hlsPath?: string;
  thumbnailPath?: string;
  playlistUrl?: string;
  thumbnailUrl?: string;
  videoId?: string;
  errorMessage?: string;
  metadata?: {
    title?: string;
    description?: string;
    tags?: string[];
    seriesId?: string;
    episodeNumber?: number;
    sessionNumber?: number;
    partNumber?: number;
    category?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UploadJobSchema = new Schema<IUploadJob>(
  {
    jobId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true },
    originalFilename: { type: String, required: true },
    tempPath: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "validating", "processing", "uploading", "completed", "failed"],
      default: "pending",
    },
    progress: { type: Number, default: 0 },
    videoType: { type: String, enum: ["short", "long"] },
    duration: Number,
    hlsPath: String,
    thumbnailPath: String,
    playlistUrl: String,
    thumbnailUrl: String,
    videoId: String,
    errorMessage: String,
    metadata: {
      title: String,
      description: String,
      tags: [String],
      seriesId: String,
      episodeNumber: Number,
      sessionNumber: Number,
      partNumber: Number,
      category: String,
    },
  },
  { timestamps: true }
);

UploadJobSchema.index({ userId: 1 });
UploadJobSchema.index({ status: 1 });
UploadJobSchema.index({ createdAt: -1 });

export const UploadJob: Model<IUploadJob> =
  mongoose.models.UploadJob ||
  mongoose.model<IUploadJob>("UploadJob", UploadJobSchema);
