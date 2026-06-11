import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const citySimulationsTable = pgTable("city_simulations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  cityName: text("city_name").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("ready"),
  population: integer("population"),
  area: real("area"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastRunAt: timestamp("last_run_at"),
});

export const insertCitySimulationSchema = createInsertSchema(citySimulationsTable).omit({ id: true, createdAt: true, lastRunAt: true });
export type InsertCitySimulation = z.infer<typeof insertCitySimulationSchema>;
export type CitySimulation = typeof citySimulationsTable.$inferSelect;
