import { Router } from "express";
import { db } from "@workspace/db";
import { userProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";
import { UpdateUserProfileBody } from "@workspace/api-zod";

const router = Router();

router.get("/users/profile", requireAuth, async (req: AuthRequest, res) => {
  const profile = await db.query.userProfilesTable.findFirst({
    where: eq(userProfilesTable.id, req.userId!),
  });
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  res.json(profile);
});

router.put("/users/profile", requireAuth, async (req: AuthRequest, res) => {
  const body = UpdateUserProfileBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error });
    return;
  }
  const [updated] = await db.update(userProfilesTable)
    .set(body.data)
    .where(eq(userProfilesTable.id, req.userId!))
    .returning();
  res.json(updated);
});

export default router;
