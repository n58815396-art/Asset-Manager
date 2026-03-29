import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInteraction extends Document {
  userId: mongoose.Types.ObjectId;
  type: "like" | "share" | "save" | "comment" | "watch";
  contentId: mongoose.Types.ObjectId;
  contentType: "video" | "short";
  content?: string;
  watchDuration?: number;
  createdAt: Date;
}

const InteractionSchema = new Schema<IInteraction>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    type: { type: String, enum: ["like", "share", "save", "comment", "watch"], required: true },
    contentId: { type: Schema.Types.ObjectId, required: true },
    contentType: { type: String, enum: ["video", "short"], required: true },
    content: String,
    watchDuration: Number,
  },
  { timestamps: true }
);

InteractionSchema.index({ userId: 1 });
InteractionSchema.index({ contentId: 1, contentType: 1 });
InteractionSchema.index({ type: 1 });
InteractionSchema.index({ createdAt: -1 });
InteractionSchema.index({ userId: 1, contentId: 1, type: 1 });

export const Interaction: Model<IInteraction> =
  mongoose.models.Interaction || mongoose.model<IInteraction>("Interaction", InteractionSchema);
