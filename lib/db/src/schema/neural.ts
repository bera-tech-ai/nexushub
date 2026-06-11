import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const neuralAppsTable = pgTable("neural_apps", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  status: text("status").notNull().default("active"),
  usersCount: integer("users_count").notNull().default(0),
  signalType: text("signal_type"),
  latencyMs: real("latency_ms"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const neuralSessionsTable = pgTable("neural_sessions", {
  id: serial("id").primaryKey(),
  appId: integer("app_id").notNull(),
  status: text("status").notNull().default("active"),
  signalQuality: real("signal_quality"),
  commandsProcessed: integer("commands_processed").default(0),
  startedAt: timestamp("started_at").notNull().defaultNow(),
});

export const insertNeuralAppSchema = createInsertSchema(neuralAppsTable).omit({ id: true, createdAt: true });
export type InsertNeuralApp = z.infer<typeof insertNeuralAppSchema>;
export type NeuralApp = typeof neuralAppsTable.$inferSelect;

export const insertNeuralSessionSchema = createInsertSchema(neuralSessionsTable).omit({ id: true, startedAt: true });
export type InsertNeuralSession = z.infer<typeof insertNeuralSessionSchema>;
export type NeuralSession = typeof neuralSessionsTable.$inferSelect;
