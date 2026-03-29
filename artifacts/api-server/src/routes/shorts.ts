import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { Short } from "../mongo/models/Short";
import { User } from "../mongo/models/User";
import { Comment } from "../mongo/models/Comment";
import { withCache, TTL } from "../lib/cache";

const router: IRouter = Router();

function toPlainShort(s: InstanceType<typeof Short>) {
  const obj = s.toObject ? s.toObject({ virtuals: false }) : s;
  return {
    id: String(obj._id),
    title: obj.title,
    description: obj.description ?? null,
    thumbnailUrl: obj.thumbnailUrl ?? null,
    playlistUrl: obj.playlistUrl,
    videoUrl: obj.videoUrl,
    duration: obj.duration,
    viewCount: obj.viewCount,
    likeCount: obj.likeCount,
    shareCount: obj.shareCount,
    commentCount: obj.commentCount,
    musicTitle: obj.musicTitle ?? null,
    tags: obj.tags ?? [],
    createdAt: obj.createdAt,
    seriesId: obj.seriesId ? String(obj.seriesId) : null,
    partNumber: obj.partNumber ?? null,
    channel: null as unknown,
  };
}

async function populateChannels(shorts: InstanceType<typeof Short>[]) {
  if (!shorts.length) return [];
  const channelIds = [...new Set(shorts.map((s) => String(s.channelId)))];
  const users = await User.find({ _id: { $in: channelIds } }).lean();
  const userMap = new Map(users.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));
  return shorts.map((s) => {
    const u = userMap.get(String(s.channelId));
    return {
      ...toPlainShort(s),
      channel: u ? { id: String((u as { _id: mongoose.Types.ObjectId })._id), username: (u as { username: string }).username, displayName: (u as { displayName: string }).displayName, avatarUrl: (u as { avatarUrl?: string }).avatarUrl ?? null, followerCount: (u as { followerCount: number }).followerCount, isVerified: (u as { isVerified: boolean }).isVerified } : null,
    };
  });
}

router.get("/", async (req, res) => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
  const limit = Math.min(50, parseInt(String(req.query.limit ?? "12")));
  const skip = (page - 1) * limit;

  const cacheKey = `shorts:${page}:${limit}`;
  const result = await withCache(cacheKey, TTL.HOME_FEED, async () => {
    const [shorts, total] = await Promise.all([
      Short.find().sort({ trendingScore: -1 }).skip(skip).limit(limit),
      Short.countDocuments(),
    ]);
    const enriched = await populateChannels(shorts);
    return { shorts: enriched, total, page, totalPages: Math.ceil(total / limit) };
  });

  res.json(result);
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid short id" });
    return;
  }

  const short = await Short.findById(id);
  if (!short) { res.status(404).json({ error: "Short not found" }); return; }

  const [enriched, comments, partsRaw] = await Promise.all([
    populateChannels([short]),
    Comment.find({ contentId: id, contentType: "short" })
      .sort({ createdAt: -1 }).limit(20)
      .populate("userId", "username displayName avatarUrl isVerified"),
    short.seriesId ? Short.find({ seriesId: short.seriesId }).sort({ partNumber: 1 }) : Promise.resolve([]),
  ]);

  const enrichedComments = comments.map((c) => {
    const u = c.userId as unknown as { _id: mongoose.Types.ObjectId; username: string; displayName: string; avatarUrl?: string; isVerified: boolean };
    return { id: String(c._id), content: c.content, likeCount: c.likeCount, createdAt: c.createdAt, user: u ? { id: String(u._id), username: u.username, displayName: u.displayName, avatarUrl: u.avatarUrl ?? null, isVerified: u.isVerified } : null };
  });

  const parts = (partsRaw as InstanceType<typeof Short>[]).map((p) => ({
    id: String(p._id),
    partNumber: p.partNumber ?? 1,
    title: p.title,
    thumbnailUrl: p.thumbnailUrl ?? null,
    duration: p.duration,
  }));

  res.json({ ...enriched[0], comments: enrichedComments, parts });
});

export default router;
