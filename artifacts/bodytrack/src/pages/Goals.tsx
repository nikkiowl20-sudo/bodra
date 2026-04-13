import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetGoals, useUpdateGoals, useGetUserProfile, useGetDashboardSummary, getGetGoalsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toDisplay, toKg, bmiCategory, bmiColor } from "@/lib/units";
import { cn } from "@/lib/utils";
import { Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  targetWeight: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function calcBmi(weightKg: number, heightCm: number): number | null {
  if (!heightCm || heightCm <= 0) return null;
  const h = heightCm / 100;
  return Math.round((weightKg / (h * h)) * 10) / 10;
}

export default function Goals() {
  const { data: profile } = useGetUserProfile();
  const { data: goals } = useGetGoals({ query: { queryKey: getGetGoalsQueryKey() } });
  const { data: summary } = useGetDashboardSummary();
  const updateGoals = useUpdateGoals();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const unit = profile?.preferredUnit ?? "kg";
  const heightCm = profile?.heightCm ?? 0;

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { targetWeight: "" },
  });

  useEffect(() => {
    if (goals) {
      form.reset({
        targetWeight: goals.targetWeightKg != null ? String(toDisplay(goals.targetWeightKg, unit)) : "",
      });
    }
  }, [goals, unit]);

  const targetWeightInput = useWatch({ control: form.control, name: "targetWeight" });
  const previewTargetKg = targetWeightInput ? toKg(parseFloat(targetWeightInput), unit) : null;
  const previewTargetBmi = previewTargetKg && heightCm ? calcBmi(previewTargetKg, heightCm) : null;

  const onSubmit = (data: FormData) => {
    const targetWeightKg = data.targetWeight ? toKg(parseFloat(data.targetWeight), unit) : null;
    const targetBmi = targetWeightKg && heightCm ? calcBmi(targetWeightKg, heightCm) : null;
    updateGoals.mutate(
      { data: { targetWeightKg, targetBmi } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
          toast({ title: "Goals updated", description: "Your fitness goals have been saved." });
        },
      }
    );
  };

  const currentWeight = summary?.currentWeightKg;
  const targetWeight = goals?.targetWeightKg;
  const currentBmi = summary?.currentBmi;
  const targetBmi = goals?.targetBmi;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Goals</h1>
          <p className="text-sm text-muted-foreground">Set your target weight — BMI is calculated automatically</p>
        </div>

        {/* Current vs Target */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground mb-1">Current weight</p>
              <p data-testid="stat-current-weight" className="text-2xl font-bold">
                {currentWeight != null ? `${toDisplay(currentWeight, unit)} ${unit}` : "—"}
              </p>
              {targetWeight != null && (
                <p className="text-xs text-muted-foreground mt-1">
                  Target: {toDisplay(targetWeight, unit)} {unit}
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground mb-1">Current BMI</p>
              <p data-testid="stat-current-bmi" className={cn("text-2xl font-bold", bmiColor(currentBmi ?? null))}>
                {currentBmi ?? "—"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {bmiCategory(currentBmi ?? null)}
                {targetBmi != null && ` · Target: ${targetBmi}`}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Progress bar */}
        {goals?.targetWeightKg && currentWeight != null && (
          <Card className="mb-6">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-primary" />
                <p className="text-sm font-medium">Weight goal</p>
                <span className="ml-auto text-sm text-muted-foreground">
                  {Math.abs(toDisplay(currentWeight, unit) - toDisplay(goals.targetWeightKg, unit)).toFixed(1)} {unit} to go
                </span>
              </div>
              {summary?.goalProgressPercent != null && (
                <>
                  <Progress value={summary.goalProgressPercent} className="h-2 mb-1" />
                  <p className="text-xs text-muted-foreground">{summary.goalProgressPercent}% progress</p>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Set goals</CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="targetWeight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target weight ({unit})</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-target-weight"
                          type="number"
                          step="0.1"
                          placeholder={unit === "kg" ? "e.g. 70" : "e.g. 154"}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {previewTargetBmi != null && (
                  <div className="rounded-lg bg-muted/50 px-4 py-3 flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Target BMI (auto-calculated)</span>
                    <span className={cn("text-sm font-semibold", bmiColor(previewTargetBmi))}>
                      {previewTargetBmi} — {bmiCategory(previewTargetBmi)}
                    </span>
                  </div>
                )}

                {!heightCm && targetWeightInput && (
                  <p className="text-xs text-muted-foreground">
                    Add your height in Settings to see target BMI.
                  </p>
                )}

                <Button
                  data-testid="button-save-goals"
                  type="submit"
                  className="w-full"
                  disabled={updateGoals.isPending}
                >
                  {updateGoals.isPending ? "Saving..." : "Save goals"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
