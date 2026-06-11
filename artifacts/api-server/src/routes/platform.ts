import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  quantumProjectsTable,
  communitiesTable,
  conversationsTable,
  learningModulesTable,
  citySimulationsTable,
  neuralAppsTable,
  biometricProfilesTable,
  activityItemsTable,
} from "@workspace/db";
import { desc } from "drizzle-orm";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/platform/stats", async (_req, res) => {
  try {
    const [quantum, communities, conversations, learning, simulations, neural, biometric] = await Promise.all([
      db.select().from(quantumProjectsTable),
      db.select().from(communitiesTable),
      db.select().from(conversationsTable),
      db.select().from(learningModulesTable),
      db.select().from(citySimulationsTable),
      db.select().from(neuralAppsTable),
      db.select().from(biometricProfilesTable),
    ]);

    const domainBreakdown = [
      { domain: "Quantum Computing", count: quantum.length, growth: 12.4 },
      { domain: "DAO Communities", count: communities.length, growth: 8.7 },
      { domain: "AI Assistant", count: conversations.length, growth: 23.1 },
      { domain: "XR Learning", count: learning.length, growth: 15.6 },
      { domain: "Smart City", count: simulations.length, growth: 9.3 },
      { domain: "Neural Interface", count: neural.length, growth: 31.2 },
      { domain: "Biometric Security", count: biometric.length, growth: 5.8 },
    ];

    res.json({
      totalUsers: 14827,
      totalProjects: quantum.length + communities.length + learning.length + simulations.length + neural.length,
      activeSessions: 342,
      domainsActive: 7,
      domainBreakdown,
    });
  } catch (err) {
    logger.error({ err }, "getPlatformStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/platform/activity", async (_req, res) => {
  try {
    const items = await db
      .select()
      .from(activityItemsTable)
      .orderBy(desc(activityItemsTable.timestamp))
      .limit(20);
    res.json(items.map((i) => ({ ...i, timestamp: i.timestamp.toISOString() })));
  } catch (err) {
    logger.error({ err }, "getRecentActivity error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
