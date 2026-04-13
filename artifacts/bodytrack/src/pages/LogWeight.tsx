import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateWeightLog, useGetUserProfile, getListWeightLogsQueryKey, getGetDashboardSummaryQueryKey, getGetStreakQueryKey, getGetWeeklyProgressQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toKg, calcBmi, bmiCategory, bmiColor } from "@/lib/units";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";

const schema = z.object({
  weight: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, { message: "Enter a valid weight" }),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function LogWeight() {
  const [unit, setUnit] = useState<"kg" | "lbs">("kg");
  const [success, setSuccess] = useState(false);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { data: profile } = useGetUserProfile();
  const createWeight = useCreateWeightLog();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      weight: "",
      date: format(new Date(), "yyyy-MM-dd"),
      notes: "",
    },
  });

  const weightVal = parseFloat(form.watch("weight"));
  const weightKg = !isNaN(weightVal) && weightVal > 0 ? toKg(weightVal, unit) : null;
  const bmi = weightKg ? calcBmi(weightKg, profile?.heightCm) : null;
  const cat = bmiCategory(bmi);
  const catColor = bmiColor(bmi);

  const onSubmit = (data: FormData) => {
    const weightKg = toKg(parseFloat(data.weight), unit);
    createWeight.mutate(
      { data: { weightKg, loggedAt: new Date(data.date).toISOString(), notes: data.notes || null } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWeightLogsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStreakQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetWeeklyProgressQueryKey() });
          setSuccess(true);
          setTimeout(() => navigate("/dashboard"), 1500);
        },
      }
    );
  };

  if (success) {
    return (
      <AppLayout>
        <div className="max-w-lg mx-auto px-6 py-16 text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Weight logged!</h2>
          <p className="text-muted-foreground">Redirecting to dashboard...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Log weight</h1>
          <p className="text-sm text-muted-foreground">Record today's weight</p>
        </div>

        <Card>
          <CardContent className="p-6">
            {/* Unit toggle */}
            <div className="flex gap-2 mb-6">
              {(["kg", "lbs"] as const).map((u) => (
                <button
                  key={u}
                  data-testid={`toggle-unit-${u}`}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-medium transition-colors border",
                    unit === u
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-secondary-foreground border-border hover:bg-muted"
                  )}
                >
                  {u}
                </button>
              ))}
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight ({unit})</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-weight"
                          type="number"
                          step="0.1"
                          placeholder={unit === "kg" ? "e.g. 75.5" : "e.g. 166.4"}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {bmi !== null && (
                  <div className="p-4 rounded-xl bg-accent/50 border border-accent">
                    <p className="text-xs text-muted-foreground mb-1">BMI preview</p>
                    <div className="flex items-baseline gap-2">
                      <span data-testid="bmi-preview" className={cn("text-2xl font-bold", catColor)}>{bmi}</span>
                      <span className={cn("text-sm font-medium", catColor)}>{cat}</span>
                    </div>
                    {!profile?.heightCm && (
                      <p className="text-xs text-muted-foreground mt-1">Add your height in settings for accurate BMI</p>
                    )}
                  </div>
                )}

                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input data-testid="input-date" type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          data-testid="input-notes"
                          placeholder="How are you feeling today?"
                          className="resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Button
                  data-testid="button-submit-weight"
                  type="submit"
                  className="w-full"
                  disabled={createWeight.isPending}
                >
                  {createWeight.isPending ? "Saving..." : "Save entry"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
