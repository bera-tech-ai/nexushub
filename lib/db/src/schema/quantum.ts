import { pgTable, serial, text, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quantumProjectsTable = pgTable("quantum_projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("active"),
  tags: json("tags").$type<string[]>().notNull().default([]),
  memberCount: integer("member_count").notNull().default(1),
  qubits: integer("qubits"),
  simulator: text("simulator"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const insertQuantumProjectSchema = createInsertSchema(quantumProjectsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertQuantumProject = z.infer<typeof insertQuantumProjectSchema>;
export type QuantumProject = typeof quantumProjectsTable.$inferSelect;
