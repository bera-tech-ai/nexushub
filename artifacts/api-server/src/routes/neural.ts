import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { neuralAppsTable, neuralSessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateNeuralAppBody, StartNeuralSessionBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/neural/applications", async (_req, res) => {
  try {
    const rows = await db.select().from(neuralAppsTable).orderBy(neuralAppsTable.createdAt);
    res.json(rows.map(toApp));
  } catch (err) {
    logger.error({ err }, "listNeuralApps error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/neural/applications", async (req, res) => {
  try {
    const body = CreateNeuralAppBody.parse(req.body);
    const [row] = await db
      .insert(neuralAppsTable)
      .values({
        name: body.name,
        description: body.description,
        category: body.category,
        signalType: body.signalType ?? null,
        status: "active",
        usersCount: 0,
        latencyMs: null,
      })
      .returning();
    res.status(201).json(toApp(row));
  } catch (err) {
    logger.error({ err }, "createNeuralApp error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/neural/applications/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(neuralAppsTable).where(eq(neuralAppsTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(toApp(row));
  } catch (err) {
    logger.error({ err }, "getNeuralApp error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/neural/sessions", async (req, res) => {
  try {
    const body = StartNeuralSessionBody.parse(req.body);
    const [row] = await db
      .insert(neuralSessionsTable)
      .values({
        appId: body.appId,
        status: "active",
        signalQuality: 0.85 + Math.random() * 0.12,
        commandsProcessed: 0,
      })
      .returning();
    await db
      .update(neuralAppsTable)
      .set({ usersCount: (await db.select().from(neuralSessionsTable).where(eq(neuralSessionsTable.appId, body.appId))).length })
      .where(eq(neuralAppsTable.id, body.appId));
    res.status(201).json(toSession(row));
  } catch (err) {
    logger.error({ err }, "startNeuralSession error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function toApp(row: typeof neuralAppsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

function toSession(row: typeof neuralSessionsTable.$inferSelect) {
  return { ...row, startedAt: row.startedAt.toISOString() };
}

export default router;
