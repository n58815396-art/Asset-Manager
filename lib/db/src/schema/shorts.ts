import { pgTable, serial, text, integer, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const shortsTable = pgTable("shorts", {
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
  musicTitle: text("music_title"),
  tags: text("tags").array().notNull().default([]),
  channelId: integer("channel_id").notNull().references(() => usersTable.id),
  seriesId: integer("series_id"),
  partNumber: integer("part_number"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("shorts_channel_idx").on(t.channelId),
  index("shorts_created_at_idx").on(t.createdAt),
  index("shorts_series_idx").on(t.seriesId),
]);

export const insertShortSchema = createInsertSchema(shortsTable).omit({ id: true, createdAt: true });
export type InsertShort = z.infer<typeof insertShortSchema>;
export type Short = typeof shortsTable.$inferSelect;
