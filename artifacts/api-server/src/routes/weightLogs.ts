import { Router } from "express";
import { db } from "@workspace/db";
import { weightLogsTable, userProfilesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";
import { CreateWeightLogBody, ListWeightLogsQueryParams, DeleteWeightLogParams } from "@workspace/api-zod";

const router = Router();

function calculateBmi(weightKg: number, heightCm: number | null | undefined): { bmi: number | null; category: string | null } {
  if (!heightCm || heightCm <= 0) return { bmi: null, category: null };
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  const rounded = Math.round(bmi * 10) / 10;
  let category: string;
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Normal";
  else if (bmi < 30) category = "Overweight";
  else category = "Obese";
  return { bmi: rounded, category };
}

router.get("/weight-logs", requireAuth, async (req: AuthRequest, res) => {
  const query = ListWeightLogsQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 50) : 50;
  const offset = query.success ? (query.data.offset ?? 0) : 0;

  const profile = await db.query.userProfilesTable.findFirst({
    where: eq(userProfilesTable.id, req.userId!),
  });

  const logs = await db.query.weightLogsTable.findMany({
    where: eq(weightLogsTable.userId, req.userId!),
    orderBy: desc(weightLogsTable.loggedAt),
    limit,
    offset,
  });

  const logsWithBmi = logs.map((log) => {
    const { bmi, category } = calculateBmi(log.weightKg, profile?.heightCm);
    return { ...log, bmi, bmiCategory: category };
  });

  res.json(logsWithBmi);
});

router.post("/weight-logs", requireAuth, async (req: AuthRequest, res) => {
  const body = CreateWeightLogBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error });
    return;
  }
  const [log] = await db.insert(weightLogsTable).values({
    userId: req.userId!,
    weightKg: body.data.weightKg,
    loggedAt: body.data.loggedAt ? new Date(body.data.loggedAt) : new Date(),
    notes: body.data.notes ?? null,
  }).returning();

  const profile = await db.query.userProfilesTable.findFirst({
    where: eq(userProfilesTable.id, req.userId!),
  });
  const { bmi, category } = calculateBmi(log.weightKg, profile?.heightCm);

  res.status(201).json({ ...log, bmi, bmiCategory: category });
});

router.delete("/weight-logs/:id", requireAuth, async (req: AuthRequest, res) => {
  const params = DeleteWeightLogParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  await db.delete(weightLogsTable)
    .where(eq(weightLogsTable.id, params.data.id));
  res.status(204).send();
});

export default router;
export { calculateBmi };
