import { pgTable, serial, text, integer, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const interactionsTable = pgTable("interactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  type: text("type").notNull(),
  contentId: integer("content_id").notNull(),
  contentType: text("content_type").notNull(),
  content: text("content"),
  watchDuration: integer("watch_duration"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("interactions_user_idx").on(t.userId),
  index("interactions_content_idx").on(t.contentId, t.contentType),
  index("interactions_type_idx").on(t.type),
  index("interactions_created_at_idx").on(t.createdAt),
]);

export const watchHistoryTable = pgTable("watch_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  contentId: integer("content_id").notNull(),
  contentType: text("content_type").notNull(),
  watchDuration: integer("watch_duration").notNull().default(0),
  completionRate: integer("completion_rate").notNull().default(0),
  watchedAt: timestamp("watched_at").notNull().defaultNow(),
}, (t) => [
  index("watch_history_user_idx").on(t.userId),
  index("watch_history_content_idx").on(t.contentId, t.contentType),
]);

export const trendingScoresTable = pgTable("trending_scores", {
  id: serial("id").primaryKey(),
  contentId: integer("content_id").notNull(),
  contentType: text("content_type").notNull(),
  score: integer("score").notNull().default(0),
  rank: integer("rank").notNull().default(0),
  calculatedAt: timestamp("calculated_at").notNull().defaultNow(),
}, (t) => [
  index("trending_scores_score_idx").on(t.score),
  index("trending_scores_content_idx").on(t.contentId, t.contentType),
]);

export const commentsTable = pgTable("comments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  contentId: integer("content_id").notNull(),
  contentType: text("content_type").notNull(),
  content: text("content").notNull(),
  likeCount: integer("like_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("comments_content_idx").on(t.contentId, t.contentType),
  index("comments_user_idx").on(t.userId),
]);

export const insertInteractionSchema = createInsertSchema(interactionsTable).omit({ id: true, createdAt: true });
export type InsertInteraction = z.infer<typeof insertInteractionSchema>;
export type Interaction = typeof interactionsTable.$inferSelect;
