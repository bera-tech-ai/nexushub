import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { conversationsTable, messagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateConversationBody, SendMessageBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const AI_RESPONSES: Record<string, string[]> = {
  health: [
    "Based on your recent activity patterns, I recommend scheduling a 20-minute walk during your lunch break. Your sedentary hours have increased by 15% this week.",
    "Your sleep quality metrics suggest you should avoid screens 45 minutes before bed. I've noticed a correlation with your reported energy levels.",
    "I've analyzed your nutritional data — you might benefit from increasing your omega-3 intake. Consider adding fatty fish twice a week.",
  ],
  finance: [
    "Your spending on subscriptions has increased 23% this quarter. I've identified 3 services with overlapping functionality that could be consolidated.",
    "Based on current market conditions and your risk profile, rebalancing your portfolio toward defensive sectors may reduce volatility.",
    "Your emergency fund covers 4.2 months of expenses — the recommended target is 6 months. At your current savings rate, you'll reach it in about 7 weeks.",
  ],
  productivity: [
    "Your peak focus hours appear to be 9-11 AM and 3-5 PM based on your task completion patterns. I recommend scheduling deep work during these windows.",
    "You've completed 78% of tasks this week, but 40% were completed in the last hour before deadlines. Distributing work earlier could reduce stress.",
    "I've noticed your meeting load is 35% above average on Tuesdays. Consider blocking Tuesday mornings as focus time and batching meetings in the afternoon.",
  ],
  general: [
    "I've analyzed your recent activity across all domains. You seem to be making great progress on your projects — keep up the momentum!",
    "Based on your interaction patterns, I can help you optimize your workflow. Would you like me to suggest a personalized productivity schedule?",
    "I'm learning from your preferences continuously. The more we interact, the more precisely I can tailor recommendations to your unique needs.",
  ],
};

function getAIResponse(domain: string, userMessage: string): string {
  const responses = AI_RESPONSES[domain] ?? AI_RESPONSES.general;
  const index = Math.floor(Math.random() * responses.length);
  return responses[index];
}

router.get("/assistant/conversations", async (_req, res) => {
  try {
    const rows = await db.select().from(conversationsTable).orderBy(conversationsTable.createdAt);
    res.json(rows.map(toConversation));
  } catch (err) {
    logger.error({ err }, "listConversations error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/assistant/conversations", async (req, res) => {
  try {
    const body = CreateConversationBody.parse(req.body);
    const [row] = await db
      .insert(conversationsTable)
      .values({
        title: body.title,
        domain: body.domain,
        messageCount: 0,
        lastMessage: null,
      })
      .returning();
    res.status(201).json(toConversation(row));
  } catch (err) {
    logger.error({ err }, "createConversation error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/assistant/conversations/:id/messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await db
      .select()
      .from(messagesTable)
      .where(eq(messagesTable.conversationId, id))
      .orderBy(messagesTable.createdAt);
    res.json(rows.map(toMessage));
  } catch (err) {
    logger.error({ err }, "listMessages error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/assistant/conversations/:id/messages", async (req, res) => {
  try {
    const conversationId = parseInt(req.params.id);
    const body = SendMessageBody.parse(req.body);

    const [convo] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, conversationId));
    if (!convo) return res.status(404).json({ error: "Conversation not found" });

    const [userMsg] = await db
      .insert(messagesTable)
      .values({ conversationId, role: "user", content: body.content })
      .returning();

    const aiContent = getAIResponse(convo.domain, body.content);
    const [aiMsg] = await db
      .insert(messagesTable)
      .values({ conversationId, role: "assistant", content: aiContent })
      .returning();

    await db
      .update(conversationsTable)
      .set({ messageCount: convo.messageCount + 2, lastMessage: aiContent })
      .where(eq(conversationsTable.id, conversationId));

    res.status(201).json({
      userMessage: toMessage(userMsg),
      assistantMessage: toMessage(aiMsg),
    });
  } catch (err) {
    logger.error({ err }, "sendMessage error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function toConversation(row: typeof conversationsTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

function toMessage(row: typeof messagesTable.$inferSelect) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export default router;
