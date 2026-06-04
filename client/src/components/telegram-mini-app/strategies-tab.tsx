import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useI18n } from "@/lib/i18n";
import { unitsLabelForCount } from "@/lib/ru-units-plural";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ShoppingCart, Target, Loader2, Coins } from "lucide-react";
import type { Strategy, StrategyVersion, Wallet as WalletType } from "@shared/schema";
import { pickLocalizedStrategyDescription } from "@shared/strategyDescription";
import StrategyDescriptionHint from "@/components/strategy-description-hint";

type AvailableStrategy = Strategy & {
  latestVersion: StrategyVersion;
  isPurchased: boolean;
  isPlayedOut: boolean;
  canBuyNow: boolean;
  purchaseExpiresAt: string | null;
  chipsResult: number | null;
};

function strategyPriceUnits(s: AvailableStrategy): number {
  const raw = s.latestVersion?.priceUnitsSnapshot ?? 0;
  const n = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(n) ? n : 0;
}

type PriceSort = "asc" | "desc";

function sortStrategiesForDisplay(list: AvailableStrategy[], priceSort: PriceSort): AvailableStrategy[] {
  const free = list.filter((s) => strategyPriceUnits(s) === 0);
  const paid = list.filter((s) => strategyPriceUnits(s) !== 0);
  free.sort((a, b) => a.id - b.id);
  paid.sort((a, b) => {
    const da = strategyPriceUnits(a) - strategyPriceUnits(b);
    if (da !== 0) return priceSort === "asc" ? da : -da;
    return a.id - b.id;
  });
  return [...free, ...paid];
}

type Props = {
  onPurchased?: () => void;
};

export function TelegramStrategiesTab({ onPurchased }: Props) {
  const { toast } = useToast();
  const { t, language } = useI18n();
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const { data: strategies, isLoading } = useQuery<AvailableStrategy[]>({
    queryKey: ["/api/strategies/available"],
    refetchOnMount: "always",
  });

  const { data: wallet } = useQuery<WalletType>({
    queryKey: ["/api/wallet"],
  });

  const purchaseMutation = useMutation({
    mutationFn: async (strategyIds: number[]) => {
      const res = await apiRequest("POST", "/api/strategies/purchase", { strategyIds });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/available"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      queryClient.prefetchQuery({ queryKey: ["/api/purchases/playable"] });
      setSelected(new Set());
      toast({ title: t.strategies.purchasedSuccessfully });
      onPurchased?.();
    },
    onError: (error: Error) => {
      toast({ title: t.strategies.purchaseFailed, description: error.message, variant: "destructive" });
    },
  });

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalCost = Array.from(selected).reduce((sum, strategyId) => {
    const entry = strategies?.find((s) => s.id === strategyId && !s.isPlayedOut) ?? null;
    const raw = entry?.latestVersion?.priceUnitsSnapshot ?? 0;
    const n = typeof raw === "number" ? raw : Number(raw);
    return sum + (Number.isFinite(n) ? n : 0);
  }, 0);

  const unitsWord = (n: number, fallback: string) => unitsLabelForCount(n, language, fallback);

  const purchasableStrategiesSorted = useMemo(() => {
    if (!strategies?.length) return [];
    return sortStrategiesForDisplay(
      strategies.filter((s) => !s.isPlayedOut || (s.isPlayedOut && s.canBuyNow)),
      "asc",
    );
  }, [strategies]);

  const showPurchaseBar = selected.size > 0;

  /** Cormorant (font-classic on Button) uses oldstyle figures — match site purchase button. */
  const purchaseButtonClassName = "[font-variant-numeric:lining-nums_tabular-nums]";

  return (
    <div className={cn("space-y-3", showPurchaseBar ? "pb-20" : "")}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-display font-bold tracking-wide inline-flex items-center gap-1.5">
            <Target className="h-4 w-4 text-amber-500/80 shrink-0" aria-hidden />
            {t.strategies.title}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">{t.strategies.subtitle}</p>
        </div>
        <Badge variant="secondary" className="text-xs shrink-0 [font-variant-numeric:lining-nums_tabular-nums]">
          <Coins className="h-3 w-3 mr-1 text-amber-500" />
          {wallet?.balanceUnits ?? 0} {unitsWord(wallet?.balanceUnits ?? 0, t.topup.units)}
        </Badge>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : !purchasableStrategiesSorted.length ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm font-medium">{t.strategies.noStrategiesAvailable}</p>
            <p className="text-xs text-muted-foreground mt-1">{t.strategies.checkBackLater}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {purchasableStrategiesSorted.map((s) => {
            const v = s.latestVersion;
            const localizedDesc = pickLocalizedStrategyDescription(v, language);
            const isFree = strategyPriceUnits(s) === 0;
            return (
              <Card
                key={s.id}
                className={cn(
                  "transition-colors",
                  s.canBuyNow && "cursor-pointer hover-elevate",
                  selected.has(s.id) && "ring-2 ring-primary",
                  !s.canBuyNow && "opacity-90 cursor-not-allowed",
                  isFree && "border-[#cea82b]/85",
                )}
                onClick={() => s.canBuyNow && toggleSelect(s.id)}
                data-testid={`card-tg-strategy-${s.id}`}
              >
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h3 translate="no" className="font-serif font-semibold text-sm leading-tight">
                        {v.nameSnapshot}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">v{v.versionNumber}</p>
                    </div>
                    {s.canBuyNow ? (
                      <Badge className="bg-green-600 text-white text-[10px] shrink-0">{t.strategies.strategyActive}</Badge>
                    ) : s.isPurchased ? (
                      <Badge className="bg-amber-600 text-white text-[10px] shrink-0">{t.strategies.owned}</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        {t.strategies.inactive}
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                    <p>
                      <span className="text-muted-foreground">{t.strategies.price}: </span>
                      <span className="font-medium casino-gold-text [font-variant-numeric:lining-nums_tabular-nums]">
                        {v.priceUnitsSnapshot} {unitsWord(v.priceUnitsSnapshot, t.topup.units)}
                      </span>
                    </p>
                    <p>
                      <span className="text-muted-foreground">{t.strategies.maxWinsShort}: </span>
                      <span className="font-medium">{v.maxWins ?? 1}</span>
                    </p>
                  </div>
                  <div className="mt-2 border-t border-border/25 pt-2">
                    <StrategyDescriptionHint
                      text={localizedDesc.trim() ? localizedDesc : t.strategies.infoDescription}
                      noTranslate={Boolean(localizedDesc.trim())}
                      size="lg"
                      expandInlineOnMobile
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {showPurchaseBar ? (
        <div className="fixed inset-x-0 bottom-[calc(3.25rem+env(safe-area-inset-bottom,0px))] z-40 px-3 pointer-events-none">
          <div className="max-w-lg mx-auto pointer-events-auto">
            <Button
              type="button"
              className={cn("w-full shadow-lg shadow-black/30", purchaseButtonClassName)}
              disabled={purchaseMutation.isPending}
              onClick={() => purchaseMutation.mutate(Array.from(selected))}
              data-testid="button-tg-purchase"
            >
              {purchaseMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="mr-2 h-4 w-4" />
              )}
              {t.strategies.buy} ({totalCost} {unitsWord(totalCost, t.dashboard.units)})
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
