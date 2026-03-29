import mongoose, { Schema, Document, Model } from "mongoose";

export interface IComment extends Document {
  userId: mongoose.Types.ObjectId;
  contentId: mongoose.Types.ObjectId;
  contentType: "video" | "short";
  content: string;
  likeCount: number;
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    contentId: { type: Schema.Types.ObjectId, required: true },
    contentType: { type: String, enum: ["video", "short"], required: true },
    content: { type: String, required: true },
    likeCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CommentSchema.index({ contentId: 1, contentType: 1 });
CommentSchema.index({ userId: 1 });
CommentSchema.index({ createdAt: -1 });

export const Comment: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", CommentSchema);
