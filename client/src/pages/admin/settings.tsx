import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Settings, Loader2, Save } from "lucide-react";
import type { SiteSettings } from "@shared/schema";
import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";

const settingsFormSchema = z.object({
  ethPerUnit: z.coerce.number().min(0.0001),
  minUnitsPurchase: z.coerce.number().int().min(1),
  availableStrategiesPercent: z.coerce.number().int().min(1).max(100),
  dailyResetTimeUtc: z.string(),
  treasuryEthAddress: z.string(),
});

type SettingsForm = z.infer<typeof settingsFormSchema>;

export default function AdminSettings() {
  const { toast } = useToast();
  const { t } = useI18n();

  const { data: settings, isLoading } = useQuery<SiteSettings>({
    queryKey: ["/api/admin/settings"],
  });

  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      ethPerUnit: 0.001,
      minUnitsPurchase: 10,
      availableStrategiesPercent: 50,
      dailyResetTimeUtc: "00:00",
      treasuryEthAddress: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        ethPerUnit: settings.ethPerUnit,
        minUnitsPurchase: settings.minUnitsPurchase,
        availableStrategiesPercent: settings.availableStrategiesPercent,
        dailyResetTimeUtc: settings.dailyResetTimeUtc,
        treasuryEthAddress: settings.treasuryEthAddress,
      });
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: async (data: SettingsForm) => {
      const res = await apiRequest("PUT", "/api/admin/settings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({ title: t.adminSettings.saved });
    },
    onError: (error: Error) => {
      toast({ title: t.adminSettings.error, description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Settings className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold" data-testid="text-admin-settings-title">{t.adminSettings.title}</h1>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="ethPerUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.adminSettings.ethPerUnit}</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.0001" data-testid="input-eth-per-unit" {...field} />
                      </FormControl>
                      <FormDescription>{t.adminSettings.ethPerUnitDesc}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="minUnitsPurchase"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.adminSettings.minUnitsPurchase}</FormLabel>
                      <FormControl>
                        <Input type="number" data-testid="input-min-units" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="availableStrategiesPercent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.adminSettings.availableStrategiesPercent}</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="100" data-testid="input-available-percent" {...field} />
                      </FormControl>
                      <FormDescription>{t.adminSettings.availableStrategiesPercentDesc}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dailyResetTimeUtc"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.adminSettings.dailyResetTimeUtc}</FormLabel>
                      <FormControl>
                        <Input type="time" data-testid="input-reset-time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="treasuryEthAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.adminSettings.treasuryEthAddress}</FormLabel>
                      <FormControl>
                        <Input placeholder="0x..." data-testid="input-treasury-address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={mutation.isPending} data-testid="button-save-settings">
                {mutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {t.adminSettings.save}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
