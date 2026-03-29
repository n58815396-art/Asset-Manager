import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { Video } from "../mongo/models/Video";
import { Short } from "../mongo/models/Short";
import { User } from "../mongo/models/User";
import { withCache, TTL } from "../lib/cache";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const type = (req.query.type as string) ?? "all";
  const limit = Math.min(50, parseInt(String(req.query.limit ?? "20")));

  const cacheKey = `trending:${type}:${limit}`;

  const result = await withCache(cacheKey, TTL.TRENDING, async () => {
    const items: {
      rank: number;
      score: number;
      contentType: "video" | "short";
      video: unknown;
      short: unknown;
    }[] = [];

    const videoLimit = type === "all" ? Math.ceil(limit / 2) : type === "videos" ? limit : 0;
    const shortLimit = type === "all" ? Math.floor(limit / 2) : type === "shorts" ? limit : 0;

    const [videos, shorts] = await Promise.all([
      videoLimit > 0 ? Video.find().sort({ trendingScore: -1 }).limit(videoLimit) : Promise.resolve([]),
      shortLimit > 0 ? Short.find().sort({ trendingScore: -1 }).limit(shortLimit) : Promise.resolve([]),
    ]);

    const allChannelIds = [
      ...(videos as InstanceType<typeof Video>[]).map((v) => String(v.channelId)),
      ...(shorts as InstanceType<typeof Short>[]).map((s) => String(s.channelId)),
    ];
    const uniqueChannelIds = [...new Set(allChannelIds)];
    const users = await User.find({ _id: { $in: uniqueChannelIds } }).lean();
    const userMap = new Map(users.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));

    const toChannel = (id: string) => {
      const u = userMap.get(id);
      return u ? { id: String((u as { _id: mongoose.Types.ObjectId })._id), username: (u as { username: string }).username, displayName: (u as { displayName: string }).displayName, avatarUrl: (u as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (u as { isVerified: boolean }).isVerified } : null;
    };

    (videos as InstanceType<typeof Video>[]).forEach((v) => {
      items.push({
        rank: 0,
        score: v.trendingScore,
        contentType: "video",
        video: { id: String(v._id), title: v.title, thumbnailUrl: v.thumbnailUrl ?? null, playlistUrl: v.playlistUrl, duration: v.duration, viewCount: v.viewCount, likeCount: v.likeCount, shareCount: v.shareCount, commentCount: v.commentCount, category: v.category ?? null, tags: v.tags, createdAt: v.createdAt, channel: toChannel(String(v.channelId)) },
        short: null,
      });
    });

    (shorts as InstanceType<typeof Short>[]).forEach((s) => {
      items.push({
        rank: 0,
        score: s.trendingScore,
        contentType: "short",
        video: null,
        short: { id: String(s._id), title: s.title, thumbnailUrl: s.thumbnailUrl ?? null, playlistUrl: s.playlistUrl, duration: s.duration, viewCount: s.viewCount, likeCount: s.likeCount, shareCount: s.shareCount, commentCount: s.commentCount, musicTitle: s.musicTitle ?? null, tags: s.tags, createdAt: s.createdAt, channel: toChannel(String(s.channelId)) },
      });
    });

    items.sort((a, b) => b.score - a.score);
    items.forEach((item, i) => { item.rank = i + 1; });

    return { items: items.slice(0, limit), updatedAt: new Date().toISOString() };
  });

  res.json(result);
});

export default router;
