import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { userProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export interface AuthRequest extends Request {
  userId?: number;
  clerkUserId?: string;
}

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const auth = getAuth(req);
  const clerkUserId = auth?.userId;
  if (!clerkUserId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.clerkUserId = clerkUserId;

  let profile = await db.query.userProfilesTable.findFirst({
    where: eq(userProfilesTable.clerkUserId, clerkUserId),
  });

  if (!profile) {
    const [created] = await db.insert(userProfilesTable).values({
      clerkUserId,
      preferredUnit: "kg",
      accentTheme: "blue",
      darkMode: false,
    }).returning();
    profile = created;
  }

  req.userId = profile.id;
  next();
};
