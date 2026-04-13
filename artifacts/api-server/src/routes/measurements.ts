import { Router } from "express";
import { db } from "@workspace/db";
import { measurementsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";
import { CreateMeasurementBody, ListMeasurementsQueryParams, DeleteMeasurementParams } from "@workspace/api-zod";

const router = Router();

router.get("/measurements", requireAuth, async (req: AuthRequest, res) => {
  const query = ListMeasurementsQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 50) : 50;
  const offset = query.success ? (query.data.offset ?? 0) : 0;

  const items = await db.query.measurementsTable.findMany({
    where: eq(measurementsTable.userId, req.userId!),
    orderBy: desc(measurementsTable.loggedAt),
    limit,
    offset,
  });
  res.json(items);
});

router.post("/measurements", requireAuth, async (req: AuthRequest, res) => {
  const body = CreateMeasurementBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error });
    return;
  }
  const [item] = await db.insert(measurementsTable).values({
    userId: req.userId!,
    loggedAt: body.data.loggedAt ? new Date(body.data.loggedAt) : new Date(),
    waistCm: body.data.waistCm ?? null,
    chestCm: body.data.chestCm ?? null,
    armsCm: body.data.armsCm ?? null,
    hipsCm: body.data.hipsCm ?? null,
    thighsCm: body.data.thighsCm ?? null,
    notes: body.data.notes ?? null,
  }).returning();
  res.status(201).json(item);
});

router.delete("/measurements/:id", requireAuth, async (req: AuthRequest, res) => {
  const params = DeleteMeasurementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  await db.delete(measurementsTable).where(eq(measurementsTable.id, params.data.id));
  res.status(204).send();
});

export default router;
