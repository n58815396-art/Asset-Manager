import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { Interaction } from "../mongo/models/Interaction";
import { Video } from "../mongo/models/Video";
import { Short } from "../mongo/models/Short";
import { Comment } from "../mongo/models/Comment";
import { cache } from "../lib/cache";

const router: IRouter = Router();

router.post("/", async (req, res) => {
  const { userId, type, contentId, contentType, content, watchDuration } = req.body;

  if (!userId || !type || !contentId || !contentType) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  if (!mongoose.Types.ObjectId.isValid(contentId)) {
    res.status(400).json({ error: "Invalid contentId" });
    return;
  }

  const interaction = await Interaction.create({
    userId,
    type,
    contentId,
    contentType,
    content: content ?? undefined,
    watchDuration: watchDuration ?? undefined,
  });

  const isVideo = contentType === "video";
  const Model = isVideo ? Video : Short;

  const updates: Record<string, unknown> = {};
  if (type === "like") updates.$inc = { likeCount: 1 };
  else if (type === "share") updates.$inc = { shareCount: 1 };
  else if (type === "watch") updates.$inc = { viewCount: 1 };
  else if (type === "comment" && content) {
    updates.$inc = { commentCount: 1 };
    await Comment.create({ userId, contentId, contentType, content });
  }

  if (Object.keys(updates).length) {
    await Model.findByIdAndUpdate(contentId, updates);
    await Model.findByIdAndUpdate(contentId, [
      {
        $set: {
          trendingScore: {
            $add: [
              { $multiply: ["$viewCount", 1] },
              { $multiply: ["$likeCount", 3] },
              { $multiply: ["$shareCount", 5] },
              { $multiply: ["$commentCount", 2] },
            ],
          },
        },
      },
    ]);
    cache.del(`video:${contentId}`);
    cache.del(`trending:all:20`);
    cache.del(`trending:videos:20`);
    cache.del(`trending:shorts:20`);
  }

  res.status(201).json({
    id: String(interaction._id),
    type: interaction.type,
    contentId: String(interaction.contentId),
    contentType: interaction.contentType,
    createdAt: interaction.createdAt,
  });
});

export default router;
