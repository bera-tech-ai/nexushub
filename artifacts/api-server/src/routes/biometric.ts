import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { biometricProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateBiometricProfileBody, VerifyBiometricBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/biometric/profiles", async (_req, res) => {
  try {
    const rows = await db.select().from(biometricProfilesTable).orderBy(biometricProfilesTable.createdAt);
    res.json(rows.map(toProfile));
  } catch (err) {
    logger.error({ err }, "listBiometricProfiles error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/biometric/profiles", async (req, res) => {
  try {
    const body = CreateBiometricProfileBody.parse(req.body);
    const [row] = await db
      .insert(biometricProfilesTable)
      .values({
        name: body.name,
        email: body.email,
        biometricTypes: body.biometricTypes,
        securityLevel: body.securityLevel,
        verificationCount: 0,
      })
      .returning();
    res.status(201).json(toProfile(row));
  } catch (err) {
    logger.error({ err }, "createBiometricProfile error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/biometric/profiles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(biometricProfilesTable).where(eq(biometricProfilesTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(toProfile(row));
  } catch (err) {
    logger.error({ err }, "getBiometricProfile error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/biometric/verify", async (req, res) => {
  try {
    const body = VerifyBiometricBody.parse(req.body);
    const [profile] = await db.select().from(biometricProfilesTable).where(eq(biometricProfilesTable.id, body.profileId));
    if (!profile) return res.status(404).json({ error: "Profile not found" });

    const confidence = body.confidence ?? (0.88 + Math.random() * 0.1);
    const success = confidence > 0.75;

    await db
      .update(biometricProfilesTable)
      .set({
        verificationCount: profile.verificationCount + 1,
        lastVerifiedAt: new Date(),
      })
      .where(eq(biometricProfilesTable.id, body.profileId));

    res.json({
      success,
      confidence: Math.round(confidence * 1000) / 1000,
      method: body.biometricType,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    logger.error({ err }, "verifyBiometric error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/biometric/stats", async (_req, res) => {
  try {
    const profiles = await db.select().from(biometricProfilesTable);
    const totalProfiles = profiles.length;
    const totalVerifications = profiles.reduce((s, p) => s + p.verificationCount, 0);
    res.json({
      totalProfiles,
      totalVerifications,
      avgConfidence: 0.923,
      successRate: 0.974,
    });
  } catch (err) {
    logger.error({ err }, "getBiometricStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function toProfile(row: typeof biometricProfilesTable.$inferSelect) {
  return {
    ...row,
    biometricTypes: (row.biometricTypes as string[]) ?? [],
    createdAt: row.createdAt.toISOString(),
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
  };
}

export default router;
