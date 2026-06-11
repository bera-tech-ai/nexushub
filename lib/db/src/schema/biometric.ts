import { pgTable, serial, text, integer, real, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const biometricProfilesTable = pgTable("biometric_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  biometricTypes: json("biometric_types").$type<string[]>().notNull().default([]),
  securityLevel: text("security_level").notNull().default("standard"),
  lastVerifiedAt: timestamp("last_verified_at"),
  verificationCount: integer("verification_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBiometricProfileSchema = createInsertSchema(biometricProfilesTable).omit({ id: true, createdAt: true, lastVerifiedAt: true });
export type InsertBiometricProfile = z.infer<typeof insertBiometricProfileSchema>;
export type BiometricProfile = typeof biometricProfilesTable.$inferSelect;
