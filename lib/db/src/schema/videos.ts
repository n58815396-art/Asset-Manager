import { pgTable, serial, text, integer, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const videosTable = pgTable("videos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url"),
  videoUrl: text("video_url").notNull(),
  duration: integer("duration").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  likeCount: integer("like_count").notNull().default(0),
  shareCount: integer("share_count").notNull().default(0),
  commentCount: integer("comment_count").notNull().default(0),
  category: text("category"),
  tags: text("tags").array().notNull().default([]),
  channelId: integer("channel_id").notNull().references(() => usersTable.id),
  seriesId: integer("series_id"),
  episodeNumber: integer("episode_number"),
  sessionNumber: integer("session_number"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("videos_channel_idx").on(t.channelId),
  index("videos_category_idx").on(t.category),
  index("videos_created_at_idx").on(t.createdAt),
  index("videos_series_idx").on(t.seriesId),
]);

export const insertVideoSchema = createInsertSchema(videosTable).omit({ id: true, createdAt: true });
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videosTable.$inferSelect;
