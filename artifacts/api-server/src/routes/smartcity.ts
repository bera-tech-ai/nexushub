import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { citySimulationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateSimulationBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function generateSimulationResult(id: number) {
  const seed = id * 17;
  const trafficScore = 60 + (seed % 30);
  const sustainabilityScore = 55 + ((seed * 3) % 35);
  const wellbeingScore = 65 + ((seed * 7) % 25);
  const energyEfficiency = 50 + ((seed * 5) % 40);

  const timeSeriesData = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    traffic: 30 + Math.sin((hour / 24) * Math.PI * 2) * 20 + (hour > 7 && hour < 9 ? 30 : 0) + (hour > 17 && hour < 19 ? 25 : 0),
    energy: 40 + Math.sin((hour / 24) * Math.PI) * 15 + (hour > 6 && hour < 22 ? 10 : 0),
    airQuality: 70 - (hour > 7 && hour < 19 ? 15 : 0) + Math.sin(hour / 4) * 5,
  }));

  const recommendations = [
    "Implement adaptive traffic signal timing at major intersections to reduce congestion by an estimated 18%.",
    "Install solar-integrated bus shelters along Route 7 and 12 corridors to reduce grid dependency.",
    "Expand green corridors in the eastern district to improve air quality by an estimated 12%.",
    "Introduce congestion pricing during peak hours (7-9 AM, 5-7 PM) to improve traffic flow.",
    "Deploy smart waste collection bins with fill-level sensors to optimize collection routes.",
  ];

  return { simulationId: id, trafficScore, sustainabilityScore, wellbeingScore, energyEfficiency, recommendations, timeSeriesData };
}

router.get("/smartcity/simulations", async (_req, res) => {
  try {
    const rows = await db.select().from(citySimulationsTable).orderBy(citySimulationsTable.createdAt);
    res.json(rows.map(toSimulation));
  } catch (err) {
    logger.error({ err }, "listSimulations error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/smartcity/simulations", async (req, res) => {
  try {
    const body = CreateSimulationBody.parse(req.body);
    const [row] = await db
      .insert(citySimulationsTable)
      .values({
        name: body.name,
        cityName: body.cityName,
        description: body.description,
        population: body.population ?? null,
        area: body.area ?? null,
        status: "ready",
      })
      .returning();
    res.status(201).json(toSimulation(row));
  } catch (err) {
    logger.error({ err }, "createSimulation error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/smartcity/simulations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(citySimulationsTable).where(eq(citySimulationsTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(toSimulation(row));
  } catch (err) {
    logger.error({ err }, "getSimulation error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/smartcity/simulations/:id/run", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(citySimulationsTable).where(eq(citySimulationsTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    await db
      .update(citySimulationsTable)
      .set({ status: "completed", lastRunAt: new Date() })
      .where(eq(citySimulationsTable.id, id));
    res.json(generateSimulationResult(id));
  } catch (err) {
    logger.error({ err }, "runSimulation error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/smartcity/metrics", async (_req, res) => {
  try {
    const sims = await db.select().from(citySimulationsTable);
    const active = sims.filter((s) => s.status === "ready").length;
    res.json({
      activeSimulations: active,
      avgTrafficScore: 72.4,
      avgSustainabilityScore: 68.1,
      totalCitiesAnalyzed: sims.length,
      co2ReductionPct: 14.7,
    });
  } catch (err) {
    logger.error({ err }, "getCityMetrics error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function toSimulation(row: typeof citySimulationsTable.$inferSelect) {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    lastRunAt: row.lastRunAt?.toISOString() ?? null,
  };
}

export default router;
