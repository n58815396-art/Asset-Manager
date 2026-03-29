import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEpisode {
  episodeNumber: number;
  title: string;
  thumbnailUrl?: string;
  duration: number;
  viewCount: number;
  videoId: mongoose.Types.ObjectId;
}

export interface ISession {
  sessionNumber: number;
  title: string;
  episodes: IEpisode[];
}

export interface ISeries extends Document {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  type: "shorts" | "videos";
  viewCount: number;
  channelId: mongoose.Types.ObjectId;
  sessions: ISession[];
  createdAt: Date;
}

const EpisodeSchema = new Schema<IEpisode>({
  episodeNumber: { type: Number, required: true },
  title: { type: String, required: true },
  thumbnailUrl: String,
  duration: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  videoId: { type: Schema.Types.ObjectId, required: true },
});

const SessionSchema = new Schema<ISession>({
  sessionNumber: { type: Number, required: true },
  title: { type: String, required: true },
  episodes: [EpisodeSchema],
});

const SeriesSchema = new Schema<ISeries>(
  {
    title: { type: String, required: true },
    description: String,
    thumbnailUrl: String,
    type: { type: String, enum: ["shorts", "videos"], default: "videos" },
    viewCount: { type: Number, default: 0 },
    channelId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    sessions: [SessionSchema],
  },
  { timestamps: true }
);

SeriesSchema.index({ channelId: 1 });
SeriesSchema.index({ type: 1 });
SeriesSchema.index({ viewCount: -1 });

export const Series: Model<ISeries> = mongoose.models.Series || mongoose.model<ISeries>("Series", SeriesSchema);
