import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateMeasurement, getListMeasurementsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";

const schema = z.object({
  date: z.string().min(1, "Date is required"),
  waist: z.string().optional(),
  chest: z.string().optional(),
  arms: z.string().optional(),
  hips: z.string().optional(),
  thighs: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function toNum(v: string | undefined): number | null {
  if (!v || v.trim() === "") return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

export default function LogMeasurements() {
  const [success, setSuccess] = useState(false);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const createMeasurement = useCreateMeasurement();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      waist: "", chest: "", arms: "", hips: "", thighs: "", notes: "",
    },
  });

  const onSubmit = (data: FormData) => {
    createMeasurement.mutate(
      {
        data: {
          loggedAt: new Date(data.date).toISOString(),
          waistCm: toNum(data.waist),
          chestCm: toNum(data.chest),
          armsCm: toNum(data.arms),
          hipsCm: toNum(data.hips),
          thighsCm: toNum(data.thighs),
          notes: data.notes || null,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMeasurementsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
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
          <h2 className="text-xl font-semibold mb-2">Measurements saved!</h2>
          <p className="text-muted-foreground">Redirecting to dashboard...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Log measurements</h1>
          <p className="text-sm text-muted-foreground">All fields optional — enter what you have</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { name: "waist" as const, label: "Waist (cm)" },
                    { name: "chest" as const, label: "Chest (cm)" },
                    { name: "arms" as const, label: "Arms (cm)" },
                    { name: "hips" as const, label: "Hips (cm)" },
                    { name: "thighs" as const, label: "Thighs (cm)" },
                  ].map(({ name, label }) => (
                    <FormField
                      key={name}
                      control={form.control}
                      name={name}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{label}</FormLabel>
                          <FormControl>
                            <Input
                              data-testid={`input-${name}`}
                              type="number"
                              step="0.1"
                              placeholder="e.g. 80"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          data-testid="input-notes"
                          placeholder="Any notes for this entry?"
                          className="resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Button
                  data-testid="button-submit-measurements"
                  type="submit"
                  className="w-full"
                  disabled={createMeasurement.isPending}
                >
                  {createMeasurement.isPending ? "Saving..." : "Save measurements"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
