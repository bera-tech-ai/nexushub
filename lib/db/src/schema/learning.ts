import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const learningModulesTable = pgTable("learning_modules", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"),
  duration: integer("duration").notNull().default(30),
  enrolledCount: integer("enrolled_count").notNull().default(0),
  xrType: text("xr_type"),
  rating: real("rating"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertLearningModuleSchema = createInsertSchema(learningModulesTable).omit({ id: true, createdAt: true });
export type InsertLearningModule = z.infer<typeof insertLearningModuleSchema>;
export type LearningModule = typeof learningModulesTable.$inferSelect;
