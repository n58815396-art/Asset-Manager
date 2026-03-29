import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { User } from "../mongo/models/User";
import { Video } from "../mongo/models/Video";
import { Short } from "../mongo/models/Short";
import { Series } from "../mongo/models/Series";

const router: IRouter = Router();

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  const [user, videoCount, shortCount, seriesCount] = await Promise.all([
    User.findById(id).lean(),
    Video.countDocuments({ channelId: id }),
    Short.countDocuments({ channelId: id }),
    Series.countDocuments({ channelId: id }),
  ]);

  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const u = user as { _id: mongoose.Types.ObjectId; username: string; displayName: string; avatarUrl?: string; bio?: string; followerCount: number; followingCount: number; isVerified: boolean };
  res.json({
    id: String(u._id),
    username: u.username,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl ?? null,
    bio: u.bio ?? null,
    followerCount: u.followerCount,
    followingCount: u.followingCount,
    isVerified: u.isVerified,
    videoCount,
    shortCount,
    seriesCount,
  });
});

router.get("/:id/videos", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) { res.status(400).json({ error: "Invalid user id" }); return; }

  const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
  const limit = 12;
  const skip = (page - 1) * limit;

  const [videos, total, user] = await Promise.all([
    Video.find({ channelId: id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Video.countDocuments({ channelId: id }),
    User.findById(id).lean(),
  ]);

  const channel = user ? { id: String((user as { _id: mongoose.Types.ObjectId })._id), username: (user as { username: string }).username, displayName: (user as { displayName: string }).displayName, avatarUrl: (user as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (user as { isVerified: boolean }).isVerified } : null;

  res.json({
    videos: videos.map((v) => ({ id: String((v as { _id: mongoose.Types.ObjectId })._id), title: (v as { title: string }).title, thumbnailUrl: (v as { thumbnailUrl?: string }).thumbnailUrl ?? null, playlistUrl: (v as { playlistUrl: string }).playlistUrl, duration: (v as { duration: number }).duration, viewCount: (v as { viewCount: number }).viewCount, likeCount: (v as { likeCount: number }).likeCount, tags: (v as { tags: string[] }).tags ?? [], createdAt: (v as { createdAt: Date }).createdAt, channel })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/:id/shorts", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) { res.status(400).json({ error: "Invalid user id" }); return; }

  const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
  const limit = 12;
  const skip = (page - 1) * limit;

  const [shorts, total, user] = await Promise.all([
    Short.find({ channelId: id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Short.countDocuments({ channelId: id }),
    User.findById(id).lean(),
  ]);

  const channel = user ? { id: String((user as { _id: mongoose.Types.ObjectId })._id), username: (user as { username: string }).username, displayName: (user as { displayName: string }).displayName, avatarUrl: (user as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (user as { isVerified: boolean }).isVerified } : null;

  res.json({
    shorts: shorts.map((s) => ({ id: String((s as { _id: mongoose.Types.ObjectId })._id), title: (s as { title: string }).title, thumbnailUrl: (s as { thumbnailUrl?: string }).thumbnailUrl ?? null, playlistUrl: (s as { playlistUrl: string }).playlistUrl, duration: (s as { duration: number }).duration, viewCount: (s as { viewCount: number }).viewCount, likeCount: (s as { likeCount: number }).likeCount, tags: (s as { tags: string[] }).tags ?? [], createdAt: (s as { createdAt: Date }).createdAt, channel })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

export default router;
