import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { learningModulesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateLearningModuleBody, ListLearningModulesQueryParams } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/learning/modules", async (req, res) => {
  try {
    const query = ListLearningModulesQueryParams.parse(req.query);
    let rows = await db.select().from(learningModulesTable).orderBy(learningModulesTable.createdAt);
    if (query.category) rows = rows.filter((r) => r.category === query.category);
    if (query.difficulty) rows = rows.filter((r) => r.difficulty === query.difficulty);
    res.json(rows.map(toModule));
  } catch (err) {
    logger.error({ err }, "listLearningModules error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/learning/modules", async (req, res) => {
  try {
    const body = CreateLearningModuleBody.parse(req.body);
    const [row] = await db
      .insert(learningModulesTable)
      .values({
        title: body.title,
        description: body.description,
        category: body.category,
        difficulty: body.difficulty,
        duration: body.duration,
        xrType: body.xrType ?? null,
        enrolledCount: 0,
        rating: null,
      })
      .returning();
    res.status(201).json(toModule(row));
  } catch (err) {
    logger.error({ err }, "createLearningModule error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/learning/modules/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(learningModulesTable).where(eq(learningModulesTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(toModule(row));
  } catch (err) {
    logger.error({ err }, "getLearningModule error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/learning/modules/:id/enroll", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [current] = await db.select().from(learningModulesTable).where(eq(learningModulesTable.id, id));
    if (!current) return res.status(404).json({ error: "Not found" });
    const [updated] = await db
      .update(learningModulesTable)
      .set({ enrolledCount: current.enrolledCount + 1 })
      .where(eq(learningModulesTable.id, id))
      .returning();
    res.json(toModule(updated));
  } catch (err) {
    logger.error({ err }, "enrollInModule error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/learning/stats", async (_req, res) => {
  try {
    const modules = await db.select().from(learningModulesTable);
    const totalModules = modules.length;
    const totalEnrollments = modules.reduce((s, m) => s + m.enrolledCount, 0);
    const rated = modules.filter((m) => m.rating != null);
    const avgRating = rated.length ? rated.reduce((s, m) => s + (m.rating ?? 0), 0) / rated.length : 0;
    const catMap = new Map<string, number>();
    for (const m of modules) catMap.set(m.category, (catMap.get(m.category) ?? 0) + 1);
    const categoryCounts = Array.from(catMap.entries()).map(([category, count]) => ({ category, count }));
    res.json({ totalModules, totalEnrollments, avgRating, categoryCounts });
  } catch (err) {
    logger.error({ err }, "getLearningStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function toModule(row: typeof learningModulesTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
