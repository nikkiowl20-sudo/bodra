import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetUserProfile, useUpdateUserProfile, getGetUserProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { applyTheme } from "@/lib/theme";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().optional(),
  heightCm: z.string().optional(),
  preferredUnit: z.enum(["kg", "lbs"]),
  accentTheme: z.enum(["pink", "blue", "gray"]),
  darkMode: z.boolean(),
});

type FormData = z.infer<typeof schema>;

const accentOptions = [
  { value: "blue", label: "Soft Blue", color: "bg-blue-500" },
  { value: "pink", label: "Pastel Pink", color: "bg-pink-400" },
  { value: "gray", label: "Clean Gray", color: "bg-gray-500" },
];

export default function Settings() {
  const { data: profile, isLoading } = useGetUserProfile();
  const updateProfile = useUpdateUserProfile();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      heightCm: "",
      preferredUnit: "kg",
      accentTheme: "blue",
      darkMode: false,
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name ?? "",
        heightCm: profile.heightCm != null ? String(profile.heightCm) : "",
        preferredUnit: profile.preferredUnit as "kg" | "lbs",
        accentTheme: profile.accentTheme as "pink" | "blue" | "gray",
        darkMode: profile.darkMode,
      });
      applyTheme({ accent: profile.accentTheme as "pink" | "blue" | "gray", dark: profile.darkMode });
    }
  }, [profile]);

  const onSubmit = (data: FormData) => {
    updateProfile.mutate(
      {
        data: {
          name: data.name || null,
          heightCm: data.heightCm ? parseFloat(data.heightCm) : null,
          preferredUnit: data.preferredUnit,
          accentTheme: data.accentTheme,
          darkMode: data.darkMode,
        },
      },
      {
        onSuccess: (updated) => {
          queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
          applyTheme({ accent: updated.accentTheme as "pink" | "blue" | "gray", dark: updated.darkMode });
          toast({ title: "Settings saved", description: "Your preferences have been updated." });
        },
      }
    );
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your profile and preferences</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Profile</CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input data-testid="input-name" placeholder="Your name" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="heightCm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Height (cm)</FormLabel>
                      <FormControl>
                        <Input data-testid="input-height" type="number" step="0.1" placeholder="e.g. 175" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight unit</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-unit">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="kg">Kilograms (kg)</SelectItem>
                          <SelectItem value="lbs">Pounds (lbs)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="accentTheme"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accent color</FormLabel>
                      <div className="flex gap-3 mt-1">
                        {accentOptions.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            data-testid={`accent-${opt.value}`}
                            onClick={() => field.onChange(opt.value)}
                            className={cn(
                              "flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors",
                              field.value === opt.value
                                ? "border-primary bg-accent text-accent-foreground"
                                : "border-border bg-secondary text-secondary-foreground hover:bg-muted"
                            )}
                          >
                            <span className={cn("w-3 h-3 rounded-full", opt.color)} />
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="darkMode"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between">
                      <FormLabel>Dark mode</FormLabel>
                      <FormControl>
                        <Switch
                          data-testid="toggle-dark-mode"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Button
                  data-testid="button-save-settings"
                  type="submit"
                  className="w-full"
                  disabled={updateProfile.isPending}
                >
                  {updateProfile.isPending ? "Saving..." : "Save settings"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
