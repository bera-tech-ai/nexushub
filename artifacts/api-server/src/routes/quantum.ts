import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { quantumProjectsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateQuantumProjectBody,
  UpdateQuantumProjectBody,
  ListQuantumProjectsQueryParams,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/quantum/projects", async (req, res) => {
  try {
    const query = ListQuantumProjectsQueryParams.parse(req.query);
    let rows = await db.select().from(quantumProjectsTable).orderBy(quantumProjectsTable.createdAt);
    if (query.status) {
      rows = rows.filter((r) => r.status === query.status);
    }
    if (query.tag) {
      rows = rows.filter((r) => (r.tags as string[]).includes(query.tag!));
    }
    res.json(rows.map(toProject));
  } catch (err) {
    logger.error({ err }, "listQuantumProjects error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/quantum/projects", async (req, res) => {
  try {
    const body = CreateQuantumProjectBody.parse(req.body);
    const [row] = await db
      .insert(quantumProjectsTable)
      .values({
        title: body.title,
        description: body.description,
        tags: body.tags ?? [],
        qubits: body.qubits ?? null,
        simulator: body.simulator ?? null,
        status: "active",
        memberCount: 1,
      })
      .returning();
    res.status(201).json(toProject(row));
  } catch (err) {
    logger.error({ err }, "createQuantumProject error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/quantum/projects/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(quantumProjectsTable).where(eq(quantumProjectsTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(toProject(row));
  } catch (err) {
    logger.error({ err }, "getQuantumProject error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/quantum/projects/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdateQuantumProjectBody.parse(req.body);
    const [row] = await db
      .update(quantumProjectsTable)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(quantumProjectsTable.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(toProject(row));
  } catch (err) {
    logger.error({ err }, "updateQuantumProject error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/quantum/projects/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(quantumProjectsTable).where(eq(quantumProjectsTable.id, id));
    res.status(204).send();
  } catch (err) {
    logger.error({ err }, "deleteQuantumProject error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/quantum/projects/:id/join", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db
      .update(quantumProjectsTable)
      .set({ memberCount: db.$count(quantumProjectsTable) as unknown as number })
      .where(eq(quantumProjectsTable.id, id))
      .returning();
    const [current] = await db.select().from(quantumProjectsTable).where(eq(quantumProjectsTable.id, id));
    if (!current) return res.status(404).json({ error: "Not found" });
    const [updated] = await db
      .update(quantumProjectsTable)
      .set({ memberCount: current.memberCount + 1 })
      .where(eq(quantumProjectsTable.id, id))
      .returning();
    res.json(toProject(updated));
  } catch (err) {
    logger.error({ err }, "joinQuantumProject error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/quantum/stats", async (_req, res) => {
  try {
    const projects = await db.select().from(quantumProjectsTable);
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === "active").length;
    const totalMembers = projects.reduce((sum, p) => sum + p.memberCount, 0);
    const simulatorHours = projects.length * 12.5;
    const simMap = new Map<string, number>();
    for (const p of projects) {
      if (p.simulator) {
        simMap.set(p.simulator, (simMap.get(p.simulator) ?? 0) + 1);
      }
    }
    const topSimulators = Array.from(simMap.entries()).map(([name, count]) => ({ name, count }));
    res.json({ totalProjects, activeProjects, totalMembers, simulatorHours, topSimulators });
  } catch (err) {
    logger.error({ err }, "getQuantumStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function toProject(row: typeof quantumProjectsTable.$inferSelect) {
  return {
    ...row,
    tags: (row.tags as string[]) ?? [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt?.toISOString() ?? null,
  };
}

export default router;
