import { Router } from "express";
import { db } from "@workspace/db";
import { weightLogsTable, measurementsTable, goalsTable, userProfilesTable } from "@workspace/db";
import { eq, desc, gte, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";
import { calculateBmi } from "./weightLogs";
import { subDays, startOfWeek, endOfWeek, format, parseISO, differenceInDays } from "date-fns";

const router = Router();

router.get("/dashboard/summary", requireAuth, async (req: AuthRequest, res) => {
  const profile = await db.query.userProfilesTable.findFirst({
    where: eq(userProfilesTable.id, req.userId!),
  });

  const recentLogs = await db.query.weightLogsTable.findMany({
    where: eq(weightLogsTable.userId, req.userId!),
    orderBy: desc(weightLogsTable.loggedAt),
    limit: 31,
  });

  const latestMeasurement = await db.query.measurementsTable.findFirst({
    where: eq(measurementsTable.userId, req.userId!),
    orderBy: desc(measurementsTable.loggedAt),
  });

  const goals = await db.query.goalsTable.findFirst({
    where: eq(goalsTable.userId, req.userId!),
  });

  const totalLogs = recentLogs.length;
  const latestLog = recentLogs[0] ?? null;
  const currentWeightKg = latestLog?.weightKg ?? null;
  const { bmi: currentBmi, category: bmiCategory } = calculateBmi(currentWeightKg ?? 0, profile?.heightCm);

  const sevenDaysAgo = subDays(new Date(), 7);
  const thirtyDaysAgo = subDays(new Date(), 30);

  const logAt7d = recentLogs.find(l => l.loggedAt <= sevenDaysAgo);
  const logAt30d = recentLogs.find(l => l.loggedAt <= thirtyDaysAgo);

  const weightChange7d = currentWeightKg !== null && logAt7d ? currentWeightKg - logAt7d.weightKg : null;
  const weightChange30d = currentWeightKg !== null && logAt30d ? currentWeightKg - logAt30d.weightKg : null;

  let goalProgressPercent: number | null = null;
  if (goals?.targetWeightKg && currentWeightKg !== null && logAt30d) {
    const startWeight = logAt30d.weightKg;
    const target = goals.targetWeightKg;
    const direction = target < startWeight ? -1 : 1;
    const totalNeeded = Math.abs(target - startWeight);
    const achieved = Math.abs(currentWeightKg - startWeight) * direction;
    if (totalNeeded > 0) {
      goalProgressPercent = Math.min(100, Math.max(0, Math.round((achieved / totalNeeded) * 100)));
    }
  }

  res.json({
    currentWeightKg,
    currentBmi: currentBmi,
    bmiCategory,
    weightChange7d,
    weightChange30d,
    goalProgressPercent,
    latestMeasurement: latestMeasurement ?? null,
    totalLogs,
  });
});

router.get("/dashboard/weekly-progress", requireAuth, async (req: AuthRequest, res) => {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const logsThisWeek = await db.query.weightLogsTable.findMany({
    where: and(
      eq(weightLogsTable.userId, req.userId!),
      gte(weightLogsTable.loggedAt, weekStart),
    ),
    orderBy: desc(weightLogsTable.loggedAt),
  });

  const count = logsThisWeek.length;
  const avgWeightKg = count > 0 ? logsThisWeek.reduce((sum, l) => sum + l.weightKg, 0) / count : null;

  const prevWeekStart = subDays(weekStart, 7);
  const logsLastWeek = await db.query.weightLogsTable.findMany({
    where: and(
      eq(weightLogsTable.userId, req.userId!),
      gte(weightLogsTable.loggedAt, prevWeekStart),
    ),
    orderBy: desc(weightLogsTable.loggedAt),
    limit: 7,
  });

  const prevAvg = logsLastWeek.length > 0 ? logsLastWeek.reduce((sum, l) => sum + l.weightKg, 0) / logsLastWeek.length : null;
  const weightChange = avgWeightKg !== null && prevAvg !== null ? avgWeightKg - prevAvg : null;

  let trend: "up" | "down" | "stable" | "insufficient_data" = "insufficient_data";
  if (weightChange !== null) {
    if (Math.abs(weightChange) < 0.2) trend = "stable";
    else if (weightChange > 0) trend = "up";
    else trend = "down";
  }

  res.json({
    weekStart: format(weekStart, "yyyy-MM-dd"),
    weekEnd: format(weekEnd, "yyyy-MM-dd"),
    logsThisWeek: count,
    avgWeightKg,
    weightChange,
    trend,
  });
});

router.get("/dashboard/streak", requireAuth, async (req: AuthRequest, res) => {
  const allLogs = await db.query.weightLogsTable.findMany({
    where: eq(weightLogsTable.userId, req.userId!),
    orderBy: desc(weightLogsTable.loggedAt),
  });

  if (allLogs.length === 0) {
    res.json({ currentStreak: 0, longestStreak: 0, lastLoggedDate: null, streakActive: false });
    return;
  }

  const uniqueDates = [...new Set(allLogs.map(l => format(l.loggedAt, "yyyy-MM-dd")))].sort((a, b) => b.localeCompare(a));
  const today = format(new Date(), "yyyy-MM-dd");
  const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;
  let prevDate: string | null = null;

  for (const dateStr of uniqueDates) {
    if (!prevDate) {
      streak = 1;
    } else {
      const diff = differenceInDays(parseISO(prevDate), parseISO(dateStr));
      if (diff === 1) {
        streak++;
      } else {
        streak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, streak);
    prevDate = dateStr;
  }

  const firstDate = uniqueDates[0];
  const streakActive = firstDate === today || firstDate === yesterday;
  if (streakActive) {
    currentStreak = 0;
    streak = 0;
    prevDate = null;
    for (const dateStr of uniqueDates) {
      if (!prevDate) {
        streak = 1;
      } else {
        const diff = differenceInDays(parseISO(prevDate), parseISO(dateStr));
        if (diff === 1) {
          streak++;
        } else {
          break;
        }
      }
      currentStreak = streak;
      prevDate = dateStr;
    }
  }

  res.json({
    currentStreak,
    longestStreak,
    lastLoggedDate: uniqueDates[0] ?? null,
    streakActive,
  });
});

export default router;
