import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { Video } from "../mongo/models/Video";
import { Short } from "../mongo/models/Short";
import { User } from "../mongo/models/User";
import { withCache, TTL } from "../lib/cache";

const router: IRouter = Router();

async function populateVideos(videos: InstanceType<typeof Video>[]) {
  if (!videos.length) return [];
  const channelIds = [...new Set(videos.map((v) => String(v.channelId)))];
  const users = await User.find({ _id: { $in: channelIds } }).lean();
  const userMap = new Map(users.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));
  return videos.map((v) => {
    const u = userMap.get(String(v.channelId));
    const channel = u ? { id: String((u as { _id: mongoose.Types.ObjectId })._id), username: (u as { username: string }).username, displayName: (u as { displayName: string }).displayName, avatarUrl: (u as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (u as { isVerified: boolean }).isVerified } : null;
    return { id: String(v._id), title: v.title, description: v.description ?? null, thumbnailUrl: v.thumbnailUrl ?? null, playlistUrl: v.playlistUrl, videoUrl: v.videoUrl, duration: v.duration, viewCount: v.viewCount, likeCount: v.likeCount, shareCount: v.shareCount, commentCount: v.commentCount, category: v.category ?? null, tags: v.tags ?? [], createdAt: v.createdAt, seriesId: v.seriesId ? String(v.seriesId) : null, channel };
  });
}

async function populateShorts(shorts: InstanceType<typeof Short>[]) {
  if (!shorts.length) return [];
  const channelIds = [...new Set(shorts.map((s) => String(s.channelId)))];
  const users = await User.find({ _id: { $in: channelIds } }).lean();
  const userMap = new Map(users.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));
  return shorts.map((s) => {
    const u = userMap.get(String(s.channelId));
    const channel = u ? { id: String((u as { _id: mongoose.Types.ObjectId })._id), username: (u as { username: string }).username, displayName: (u as { displayName: string }).displayName, avatarUrl: (u as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (u as { isVerified: boolean }).isVerified } : null;
    return { id: String(s._id), title: s.title, description: s.description ?? null, thumbnailUrl: s.thumbnailUrl ?? null, playlistUrl: s.playlistUrl, videoUrl: s.videoUrl, duration: s.duration, viewCount: s.viewCount, likeCount: s.likeCount, shareCount: s.shareCount, commentCount: s.commentCount, musicTitle: s.musicTitle ?? null, tags: s.tags ?? [], createdAt: s.createdAt, seriesId: s.seriesId ? String(s.seriesId) : null, partNumber: s.partNumber ?? null, channel };
  });
}

router.get("/banner", async (_req, res) => {
  const result = await withCache("feed:banner", TTL.BANNER, async () => {
    const videos = await Video.find().sort({ trendingScore: -1 }).limit(10);
    return { videos: await populateVideos(videos) };
  });
  res.json(result);
});

router.get("/home", async (req, res) => {
  const userId = req.query.userId as string | undefined;
  const cacheKey = `feed:home:${userId ?? "anon"}`;

  const result = await withCache(cacheKey, TTL.HOME_FEED, async () => {
    const [bannerVideos, shorts, videos] = await Promise.all([
      Video.find().sort({ trendingScore: -1 }).limit(10),
      Short.find().sort({ trendingScore: -1 }).limit(12),
      Video.find().sort({ trendingScore: -1, createdAt: -1 }).limit(18),
    ]);

    const [enrichedBanner, enrichedShorts, enrichedVideos] = await Promise.all([
      populateVideos(bannerVideos),
      populateShorts(shorts),
      populateVideos(videos),
    ]);

    const trending = enrichedVideos.slice(0, 10).map((v, i) => ({
      rank: i + 1,
      score: v.viewCount * 1 + v.likeCount * 3 + v.shareCount * 5 + v.commentCount * 2,
      contentType: "video" as const,
      video: v,
      short: null,
    }));

    return { banner: enrichedBanner, shorts: enrichedShorts, videos: enrichedVideos, trending };
  });

  res.json(result);
});

export default router;
