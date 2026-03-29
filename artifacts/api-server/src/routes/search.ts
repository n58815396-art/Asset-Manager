import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { Video } from "../mongo/models/Video";
import { Short } from "../mongo/models/Short";
import { User } from "../mongo/models/User";
import { withCache, TTL } from "../lib/cache";

const router: IRouter = Router();

router.get("/preview", async (_req, res) => {
  const result = await withCache("search:preview", TTL.SEARCH_PREVIEW, async () => {
    const shorts = await Short.find().sort({ trendingScore: -1 }).limit(18);
    const channelIds = [...new Set(shorts.map((s) => String(s.channelId)))];
    const users = await User.find({ _id: { $in: channelIds } }).lean();
    const userMap = new Map(users.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));

    return {
      reels: shorts.map((s) => {
        const u = userMap.get(String(s.channelId));
        const channel = u ? { id: String((u as { _id: mongoose.Types.ObjectId })._id), username: (u as { username: string }).username, displayName: (u as { displayName: string }).displayName, avatarUrl: (u as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (u as { isVerified: boolean }).isVerified } : null;
        return { id: String(s._id), title: s.title, thumbnailUrl: s.thumbnailUrl ?? null, playlistUrl: s.playlistUrl, duration: s.duration, viewCount: s.viewCount, likeCount: s.likeCount, tags: s.tags ?? [], createdAt: s.createdAt, channel };
      }),
    };
  });
  res.json(result);
});

router.get("/", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const type = (req.query.type as string) ?? "all";

  if (!q) {
    res.json({ shorts: [], videos: [], users: [], total: 0, query: q });
    return;
  }

  const textFilter = { $text: { $search: q } };
  const regexFilter = (field: string) => ({ [field]: { $regex: q, $options: "i" } });

  const [videos, shorts, users] = await Promise.all([
    (type === "all" || type === "videos")
      ? Video.find(textFilter).sort({ score: { $meta: "textScore" } }).limit(12).catch(() => Video.find(regexFilter("title")).limit(12))
      : Promise.resolve([]),
    (type === "all" || type === "shorts")
      ? Short.find(textFilter).sort({ score: { $meta: "textScore" } }).limit(8).catch(() => Short.find(regexFilter("title")).limit(8))
      : Promise.resolve([]),
    (type === "all" || type === "users")
      ? User.find({ $or: [regexFilter("username"), regexFilter("displayName")] }).limit(6).lean()
      : Promise.resolve([]),
  ]);

  const channelIds = [...new Set([
    ...(videos as InstanceType<typeof Video>[]).map((v) => String(v.channelId)),
    ...(shorts as InstanceType<typeof Short>[]).map((s) => String(s.channelId)),
  ])];
  const channelUsers = await User.find({ _id: { $in: channelIds } }).lean();
  const userMap = new Map(channelUsers.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));
  const toChannel = (id: string) => {
    const u = userMap.get(id);
    return u ? { id: String((u as { _id: mongoose.Types.ObjectId })._id), username: (u as { username: string }).username, displayName: (u as { displayName: string }).displayName, avatarUrl: (u as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (u as { isVerified: boolean }).isVerified } : null;
  };

  const enrichedVideos = (videos as InstanceType<typeof Video>[]).map((v) => ({ id: String(v._id), title: v.title, thumbnailUrl: v.thumbnailUrl ?? null, playlistUrl: v.playlistUrl, duration: v.duration, viewCount: v.viewCount, likeCount: v.likeCount, tags: v.tags, createdAt: v.createdAt, channel: toChannel(String(v.channelId)) }));
  const enrichedShorts = (shorts as InstanceType<typeof Short>[]).map((s) => ({ id: String(s._id), title: s.title, thumbnailUrl: s.thumbnailUrl ?? null, playlistUrl: s.playlistUrl, duration: s.duration, viewCount: s.viewCount, likeCount: s.likeCount, tags: s.tags, createdAt: s.createdAt, channel: toChannel(String(s.channelId)) }));
  const enrichedUsers = (users as { _id: mongoose.Types.ObjectId; username: string; displayName: string; avatarUrl?: string; isVerified: boolean }[]).map((u) => ({ id: String(u._id), username: u.username, displayName: u.displayName, avatarUrl: u.avatarUrl ?? null, isVerified: u.isVerified }));

  res.json({ videos: enrichedVideos, shorts: enrichedShorts, users: enrichedUsers, total: enrichedVideos.length + enrichedShorts.length + enrichedUsers.length, query: q });
});

export default router;
