import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { Series } from "../mongo/models/Series";
import { User } from "../mongo/models/User";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
  const limit = Math.min(50, parseInt(String(req.query.limit ?? "12")));
  const skip = (page - 1) * limit;

  const [series, total] = await Promise.all([
    Series.find().sort({ viewCount: -1 }).skip(skip).limit(limit),
    Series.countDocuments(),
  ]);

  const channelIds = [...new Set(series.map((s) => String(s.channelId)))];
  const users = await User.find({ _id: { $in: channelIds } }).lean();
  const userMap = new Map(users.map((u) => [String((u as { _id: mongoose.Types.ObjectId })._id), u]));

  const enriched = series.map((s) => {
    const u = userMap.get(String(s.channelId));
    return {
      id: String(s._id),
      title: s.title,
      description: s.description ?? null,
      thumbnailUrl: s.thumbnailUrl ?? null,
      type: s.type,
      viewCount: s.viewCount,
      createdAt: s.createdAt,
      channel: u ? { id: String((u as { _id: mongoose.Types.ObjectId })._id), username: (u as { username: string }).username, displayName: (u as { displayName: string }).displayName, avatarUrl: (u as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (u as { isVerified: boolean }).isVerified } : null,
    };
  });

  res.json({ series: enriched, total, page, totalPages: Math.ceil(total / limit) });
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid series id" });
    return;
  }

  const s = await Series.findById(id);
  if (!s) { res.status(404).json({ error: "Series not found" }); return; }

  const channel = await User.findById(s.channelId).lean();

  res.json({
    id: String(s._id),
    title: s.title,
    description: s.description ?? null,
    thumbnailUrl: s.thumbnailUrl ?? null,
    type: s.type,
    viewCount: s.viewCount,
    createdAt: s.createdAt,
    channel: channel ? { id: String((channel as { _id: mongoose.Types.ObjectId })._id), username: (channel as { username: string }).username, displayName: (channel as { displayName: string }).displayName, avatarUrl: (channel as { avatarUrl?: string }).avatarUrl ?? null, isVerified: (channel as { isVerified: boolean }).isVerified } : null,
    sessions: (s.sessions ?? []).map((sess) => ({
      id: String(sess._id ?? ""),
      sessionNumber: sess.sessionNumber,
      title: sess.title,
      episodes: (sess.episodes ?? []).map((ep) => ({
        id: String(ep._id ?? ""),
        episodeNumber: ep.episodeNumber,
        title: ep.title,
        thumbnailUrl: ep.thumbnailUrl ?? null,
        duration: ep.duration,
        viewCount: ep.viewCount,
        videoId: String(ep.videoId),
      })),
    })),
  });
});

export default router;
