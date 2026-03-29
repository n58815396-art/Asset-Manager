import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { Video } from "../mongo/models/Video";
import { User } from "../mongo/models/User";
import { Comment } from "../mongo/models/Comment";
import { withCache, TTL } from "../lib/cache";

const router: IRouter = Router();

const CATEGORIES = [
  "Entertainment", "Music", "Gaming", "Education", "Technology",
  "Sports", "Travel", "Food", "Fashion", "Comedy", "News", "Science",
];

function toPlainVideo(v: InstanceType<typeof Video> & { channel?: unknown }) {
  const obj = v.toObject ? v.toObject({ virtuals: false }) : v;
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
    category: obj.category ?? null,
    tags: obj.tags ?? [],
    createdAt: obj.createdAt,
    seriesId: obj.seriesId ? String(obj.seriesId) : null,
    episodeNumber: obj.episodeNumber ?? null,
    sessionNumber: obj.sessionNumber ?? null,
    channel: obj.channel ?? null,
  };
}

async function populateChannels(videos: InstanceType<typeof Video>[]) {
  if (!videos.length) return [];
  const channelIds = [...new Set(videos.map((v) => String(v.channelId)))];
  const users = await User.find({ _id: { $in: channelIds } }).lean();
  const userMap = new Map(users.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));
  return videos.map((v) => {
    const obj = v.toObject();
    const user = userMap.get(String(v.channelId));
    return {
      ...toPlainVideo(v),
      channel: user
        ? { id: String((user as { _id: mongoose.Types.ObjectId })._id), username: (user as { username: string }).username, displayName: (user as { displayName: string }).displayName, avatarUrl: (user as { avatarUrl?: string }).avatarUrl ?? null, followerCount: (user as { followerCount: number }).followerCount, isVerified: (user as { isVerified: boolean }).isVerified }
        : null,
    };
  });
}

router.get("/", async (req, res) => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
  const limit = Math.min(50, parseInt(String(req.query.limit ?? "12")));
  const skip = (page - 1) * limit;
  const category = req.query.category as string | undefined;
  const sortBy = (req.query.sortBy as string) ?? "recommended";

  const filter = category ? { category } : {};
  const sort =
    sortBy === "newest" ? { createdAt: -1 as const }
    : sortBy === "popular" ? { viewCount: -1 as const }
    : { trendingScore: -1 as const };

  const cacheKey = `videos:${page}:${limit}:${category ?? ""}:${sortBy}`;
  const result = await withCache(cacheKey, TTL.HOME_FEED, async () => {
    const [videos, total] = await Promise.all([
      Video.find(filter).sort(sort).skip(skip).limit(limit),
      Video.countDocuments(filter),
    ]);
    const enriched = await populateChannels(videos);
    return { videos: enriched, total, page, totalPages: Math.ceil(total / limit) };
  });

  res.json(result);
});

router.get("/meta/categories", (_req, res) => {
  res.json({ categories: CATEGORIES });
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid video id" });
    return;
  }

  const cacheKey = `video:${id}`;
  const result = await withCache(cacheKey, TTL.VIDEO_DETAIL, async () => {
    const video = await Video.findById(id);
    if (!video) return null;

    const [suggested, comments] = await Promise.all([
      Video.find({ _id: { $ne: video._id } }).sort({ trendingScore: -1 }).limit(10),
      Comment.find({ contentId: id, contentType: "video" }).sort({ createdAt: -1 }).limit(20).populate("userId", "username displayName avatarUrl isVerified"),
    ]);

    const [enriched, enrichedSuggested] = await Promise.all([
      populateChannels([video]),
      populateChannels(suggested),
    ]);

    const enrichedComments = comments.map((c) => {
      const u = c.userId as unknown as { _id: mongoose.Types.ObjectId; username: string; displayName: string; avatarUrl?: string; isVerified: boolean };
      return {
        id: String(c._id),
        content: c.content,
        likeCount: c.likeCount,
        createdAt: c.createdAt,
        user: u ? { id: String(u._id), username: u.username, displayName: u.displayName, avatarUrl: u.avatarUrl ?? null, isVerified: u.isVerified } : null,
      };
    });

    return { ...enriched[0], suggestedVideos: enrichedSuggested, comments: enrichedComments, series: null };
  });

  if (!result) { res.status(404).json({ error: "Video not found" }); return; }
  res.json(result);
});

export default router;
