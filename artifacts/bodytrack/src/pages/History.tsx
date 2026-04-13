import { useState } from "react";
import { useListWeightLogs, useListMeasurements, useDeleteWeightLog, useDeleteMeasurement, useGetUserProfile, getListWeightLogsQueryKey, getListMeasurementsQueryKey, getGetDashboardSummaryQueryKey, getGetStreakQueryKey, getGetWeeklyProgressQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toDisplay, bmiCategory, bmiColor } from "@/lib/units";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

type MeasurementKey = "waistCm" | "chestCm" | "armsCm" | "hipsCm" | "thighsCm";

const measurementLabels: Record<MeasurementKey, string> = {
  waistCm: "Waist",
  chestCm: "Chest",
  armsCm: "Arms",
  hipsCm: "Hips",
  thighsCm: "Thighs",
};

export default function History() {
  const { data: profile } = useGetUserProfile();
  const { data: weightLogs, isLoading: loadingWeight } = useListWeightLogs({ limit: 100 });
  const { data: measurements, isLoading: loadingMeasurements } = useListMeasurements({ limit: 100 });
  const deleteWeight = useDeleteWeightLog();
  const deleteMeasurement = useDeleteMeasurement();
  const queryClient = useQueryClient();
  const unit = profile?.preferredUnit ?? "kg";
  const [selectedMeasurement, setSelectedMeasurement] = useState<MeasurementKey>("waistCm");

  const handleDeleteWeight = (id: number) => {
    deleteWeight.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListWeightLogsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStreakQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetWeeklyProgressQueryKey() });
      },
    });
  };

  const handleDeleteMeasurement = (id: number) => {
    deleteMeasurement.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMeasurementsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      },
    });
  };

  const weightChartData = (weightLogs ?? []).slice().reverse().map((log) => ({
    date: format(parseISO(log.loggedAt), "MMM d"),
    weight: toDisplay(log.weightKg, unit),
  }));

  const measurementChartData = (measurements ?? []).slice().reverse().map((m) => ({
    date: format(parseISO(m.loggedAt), "MMM d"),
    value: m[selectedMeasurement] ?? null,
  })).filter((d) => d.value !== null);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">History</h1>
          <p className="text-sm text-muted-foreground">All your logged entries</p>
        </div>

        <Tabs defaultValue="weight">
          <TabsList className="mb-6">
            <TabsTrigger value="weight" data-testid="tab-weight">Weight</TabsTrigger>
            <TabsTrigger value="measurements" data-testid="tab-measurements">Measurements</TabsTrigger>
          </TabsList>

          <TabsContent value="weight">
            {/* Chart */}
            {weightChartData.length > 1 && (
              <Card className="mb-6">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base font-semibold">Weight trend</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={weightChartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 11 }} />
                      <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Table */}
            <Card>
              <CardContent className="p-0">
                {loadingWeight ? (
                  <div className="p-6 space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
                  </div>
                ) : !weightLogs?.length ? (
                  <div className="p-12 text-center text-muted-foreground">No weight entries yet</div>
                ) : (
                  <div className="divide-y divide-border">
                    <div className="grid grid-cols-4 px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <span>Date</span>
                      <span>Weight</span>
                      <span>BMI</span>
                      <span>Notes</span>
                    </div>
                    {weightLogs.map((log) => (
                      <div key={log.id} data-testid={`row-weight-${log.id}`} className="grid grid-cols-4 px-5 py-4 items-center hover:bg-muted/30 transition-colors group">
                        <span className="text-sm">{format(parseISO(log.loggedAt), "MMM d, yyyy")}</span>
                        <span className="text-sm font-semibold">{toDisplay(log.weightKg, unit)} {unit}</span>
                        <span className={cn("text-sm font-medium", bmiColor(log.bmi ?? null))}>
                          {log.bmi ?? "—"} {log.bmiCategory ? <span className="text-xs font-normal">({log.bmiCategory})</span> : ""}
                        </span>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground truncate">{log.notes ?? ""}</span>
                          <Button
                            data-testid={`button-delete-weight-${log.id}`}
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteWeight(log.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="measurements">
            {/* Measurement selector for chart */}
            <div className="flex flex-wrap gap-2 mb-4">
              {(Object.entries(measurementLabels) as [MeasurementKey, string][]).map(([key, label]) => (
                <button
                  key={key}
                  data-testid={`btn-measurement-${key}`}
                  type="button"
                  onClick={() => setSelectedMeasurement(key)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border",
                    selectedMeasurement === key
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-secondary-foreground border-border hover:bg-muted"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {measurementChartData.length > 1 && (
              <Card className="mb-6">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base font-semibold">{measurementLabels[selectedMeasurement]} trend</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={measurementChartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 11 }} />
                      <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="p-0">
                {loadingMeasurements ? (
                  <div className="p-6 space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
                  </div>
                ) : !measurements?.length ? (
                  <div className="p-12 text-center text-muted-foreground">No measurement entries yet</div>
                ) : (
                  <div className="divide-y divide-border">
                    <div className="grid grid-cols-6 px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <span>Date</span>
                      <span>Waist</span>
                      <span>Chest</span>
                      <span>Arms</span>
                      <span>Hips</span>
                      <span>Thighs</span>
                    </div>
                    {measurements.map((m) => (
                      <div key={m.id} data-testid={`row-measurement-${m.id}`} className="grid grid-cols-6 px-5 py-4 items-center hover:bg-muted/30 transition-colors group">
                        <span className="text-sm">{format(parseISO(m.loggedAt), "MMM d, yyyy")}</span>
                        <span className="text-sm">{m.waistCm ?? "—"}</span>
                        <span className="text-sm">{m.chestCm ?? "—"}</span>
                        <span className="text-sm">{m.armsCm ?? "—"}</span>
                        <span className="text-sm">{m.hipsCm ?? "—"}</span>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{m.thighsCm ?? "—"}</span>
                          <Button
                            data-testid={`button-delete-measurement-${m.id}`}
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteMeasurement(m.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
