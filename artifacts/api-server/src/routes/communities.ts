import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { communitiesTable, proposalsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreateCommunityBody,
  CreateProposalBody,
  VoteOnProposalBody,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/communities", async (_req, res) => {
  try {
    const rows = await db.select().from(communitiesTable).orderBy(communitiesTable.createdAt);
    res.json(rows.map(toCommunity));
  } catch (err) {
    logger.error({ err }, "listCommunities error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/communities", async (req, res) => {
  try {
    const body = CreateCommunityBody.parse(req.body);
    const [row] = await db
      .insert(communitiesTable)
      .values({
        name: body.name,
        description: body.description,
        governanceModel: body.governanceModel ?? null,
        memberCount: 1,
        proposalCount: 0,
        treasuryBalance: 0,
      })
      .returning();
    res.status(201).json(toCommunity(row));
  } catch (err) {
    logger.error({ err }, "createCommunity error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/communities/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(communitiesTable).where(eq(communitiesTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(toCommunity(row));
  } catch (err) {
    logger.error({ err }, "getCommunity error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/communities/:id/proposals", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await db
      .select()
      .from(proposalsTable)
      .where(eq(proposalsTable.communityId, id))
      .orderBy(proposalsTable.createdAt);
    res.json(rows.map(toProposal));
  } catch (err) {
    logger.error({ err }, "listProposals error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/communities/:id/proposals", async (req, res) => {
  try {
    const communityId = parseInt(req.params.id);
    const body = CreateProposalBody.parse(req.body);
    const [row] = await db
      .insert(proposalsTable)
      .values({
        communityId,
        title: body.title,
        description: body.description,
        status: "active",
        votesFor: 0,
        votesAgainst: 0,
        deadline: body.deadline ?? null,
      })
      .returning();
    await db
      .update(communitiesTable)
      .set({ proposalCount: (await db.select().from(proposalsTable).where(eq(proposalsTable.communityId, communityId))).length })
      .where(eq(communitiesTable.id, communityId));
    res.status(201).json(toProposal(row));
  } catch (err) {
    logger.error({ err }, "createProposal error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/communities/:id/proposals/:proposalId/vote", async (req, res) => {
  try {
    const proposalId = parseInt(req.params.proposalId);
    const body = VoteOnProposalBody.parse(req.body);
    const [current] = await db.select().from(proposalsTable).where(eq(proposalsTable.id, proposalId));
    if (!current) return res.status(404).json({ error: "Not found" });
    const [updated] = await db
      .update(proposalsTable)
      .set({
        votesFor: body.vote === "for" ? current.votesFor + 1 : current.votesFor,
        votesAgainst: body.vote === "against" ? current.votesAgainst + 1 : current.votesAgainst,
      })
      .where(eq(proposalsTable.id, proposalId))
      .returning();
    res.json(toProposal(updated));
  } catch (err) {
    logger.error({ err }, "voteOnProposal error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function toCommunity(row: typeof communitiesTable.$inferSelect) {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
  };
}

function toProposal(row: typeof proposalsTable.$inferSelect) {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
  };
}

export default router;
