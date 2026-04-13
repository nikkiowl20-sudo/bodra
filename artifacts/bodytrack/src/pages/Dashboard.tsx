import { useGetDashboardSummary, useGetWeeklyProgress, useGetStreak, useListWeightLogs } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Activity, TrendingUp, TrendingDown, Minus, Target, Flame, Plus } from "lucide-react";
import { bmiCategory, bmiColor, toDisplay } from "@/lib/units";
import { useGetUserProfile } from "@workspace/api-client-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

function StatCard({ label, value, sub, color }: { label: string; value: React.ReactNode; sub?: string; color?: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm text-muted-foreground font-medium mb-1">{label}</p>
        <p data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`} className={cn("text-3xl font-bold tracking-tight", color ?? "text-foreground")}>
          {value}
        </p>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: weekly, isLoading: loadingWeekly } = useGetWeeklyProgress();
  const { data: streak } = useGetStreak();
  const { data: profile } = useGetUserProfile();
  const { data: weightLogs } = useListWeightLogs({ limit: 30 });

  const unit = profile?.preferredUnit ?? "kg";

  const chartData = (weightLogs ?? []).slice().reverse().map((log) => ({
    date: format(parseISO(log.loggedAt), "MMM d"),
    weight: toDisplay(log.weightKg, unit),
  }));

  const bmi = summary?.currentBmi ?? null;
  const cat = bmiCategory(bmi);
  const catColor = bmiColor(bmi);

  const weightDisplay = summary?.currentWeightKg != null ? toDisplay(summary.currentWeightKg, unit) : null;

  const changeIcon = (val: number | null | undefined) => {
    if (!val) return <Minus className="w-3 h-3" />;
    if (val < 0) return <TrendingDown className="w-3 h-3 text-green-500" />;
    return <TrendingUp className="w-3 h-3 text-amber-500" />;
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Your fitness overview</p>
          </div>
          <Link href="/log-weight" data-testid="button-log-weight" className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity shadow-sm">
            <Plus className="w-4 h-4" />
            Log weight
          </Link>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {loadingSummary ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
          ) : (
            <>
              <StatCard
                label="Current weight"
                value={weightDisplay != null ? `${weightDisplay} ${unit}` : "—"}
                sub={summary?.weightChange7d != null ? `${summary.weightChange7d > 0 ? "+" : ""}${toDisplay(summary.weightChange7d, unit).toFixed(1)} ${unit} this week` : undefined}
              />
              <StatCard
                label="BMI"
                value={bmi ?? "—"}
                sub={cat}
                color={catColor}
              />
              <StatCard
                label="Streak"
                value={streak ? (
                  <span className="flex items-center gap-2">
                    <Flame className={cn("w-6 h-6", streak.streakActive ? "text-orange-500" : "text-muted-foreground")} />
                    {streak.currentStreak}d
                  </span>
                ) : "—"}
                sub={streak?.longestStreak ? `Best: ${streak.longestStreak} days` : undefined}
              />
              <StatCard
                label="Total logs"
                value={summary?.totalLogs ?? 0}
                sub="all time entries"
              />
            </>
          )}
        </div>

        {/* Goal progress */}
        {summary?.goalProgressPercent != null && (
          <Card className="mb-6">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Goal progress</span>
                </div>
                <span className="text-sm font-semibold text-primary">{summary.goalProgressPercent}%</span>
              </div>
              <Progress value={summary.goalProgressPercent} className="h-2" />
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Weight chart */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold">Weight over time</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {chartData.length === 0 ? (
                <div className="h-48 flex items-center justify-center">
                  <div className="text-center">
                    <Activity className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No weight data yet</p>
                    <Link href="/log-weight" className="text-sm text-primary hover:underline mt-1 inline-block">Log your first entry</Link>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
                      labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    />
                    <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: "hsl(var(--primary))" }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Weekly summary */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold">This week</CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              {loadingWeekly ? <Skeleton className="h-32 rounded-lg" /> : weekly ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Logs this week</p>
                    <p data-testid="stat-weekly-logs" className="text-2xl font-bold">{weekly.logsThisWeek}/7</p>
                    <Progress value={(weekly.logsThisWeek / 7) * 100} className="h-1.5 mt-2" />
                  </div>
                  {weekly.avgWeightKg != null && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Average weight</p>
                      <p className="text-lg font-semibold">{toDisplay(weekly.avgWeightKg, unit)} {unit}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm">
                    {changeIcon(weekly.weightChange)}
                    <span className={cn(
                      "capitalize font-medium",
                      weekly.trend === "down" ? "text-green-500" :
                      weekly.trend === "up" ? "text-amber-500" :
                      "text-muted-foreground"
                    )}>
                      {weekly.trend === "insufficient_data" ? "Not enough data" : weekly.trend}
                    </span>
                    {weekly.weightChange != null && (
                      <span className="text-muted-foreground">({weekly.weightChange > 0 ? "+" : ""}{toDisplay(weekly.weightChange, unit).toFixed(1)} {unit})</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No data yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Latest measurements */}
        {summary?.latestMeasurement && (
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Latest measurements</CardTitle>
                <Link href="/log-measurements">
                  <a className="text-sm text-primary hover:underline">Add new</a>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { key: "waistCm", label: "Waist" },
                  { key: "chestCm", label: "Chest" },
                  { key: "armsCm", label: "Arms" },
                  { key: "hipsCm", label: "Hips" },
                  { key: "thighsCm", label: "Thighs" },
                ].map(({ key, label }) => {
                  const val = summary.latestMeasurement?.[key as keyof typeof summary.latestMeasurement];
                  if (!val) return null;
                  return (
                    <div key={key}>
                      <p className="text-xs text-muted-foreground mb-1">{label}</p>
                      <p data-testid={`measurement-${key}`} className="text-lg font-semibold">{val} cm</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
