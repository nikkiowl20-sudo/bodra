import { Router } from "express";
import { db } from "@workspace/db";
import { goalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";
import { UpdateGoalsBody } from "@workspace/api-zod";

const router = Router();

router.get("/goals", requireAuth, async (req: AuthRequest, res) => {
  const goals = await db.query.goalsTable.findFirst({
    where: eq(goalsTable.userId, req.userId!),
  });
  if (!goals) {
    res.status(404).json({ error: "No goals set" });
    return;
  }
  res.json(goals);
});

router.put("/goals", requireAuth, async (req: AuthRequest, res) => {
  const body = UpdateGoalsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error });
    return;
  }

  const existing = await db.query.goalsTable.findFirst({
    where: eq(goalsTable.userId, req.userId!),
  });

  if (existing) {
    const [updated] = await db.update(goalsTable)
      .set({ ...body.data, updatedAt: new Date() })
      .where(eq(goalsTable.userId, req.userId!))
      .returning();
    res.json(updated);
  } else {
    const [created] = await db.insert(goalsTable).values({
      userId: req.userId!,
      targetWeightKg: body.data.targetWeightKg ?? null,
      targetBmi: body.data.targetBmi ?? null,
      updatedAt: new Date(),
    }).returning();
    res.json(created);
  }
});

export default router;
