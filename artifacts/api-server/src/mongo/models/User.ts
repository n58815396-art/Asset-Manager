import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  followerCount: number;
  followingCount: number;
  isVerified: boolean;
  email?: string;
  googleId?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    avatarUrl: String,
    bio: String,
    followerCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    email: String,
    googleId: String,
  },
  { timestamps: true }
);

UserSchema.index({ username: 1 });
UserSchema.index({ googleId: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ followerCount: -1 });

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
