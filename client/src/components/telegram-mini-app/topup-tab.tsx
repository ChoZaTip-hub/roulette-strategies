import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { History, Plus, Coins } from "lucide-react";
import type { Wallet as WalletType, UnitTopup } from "@shared/schema";
import { topupHistoryMethodLabel } from "@/lib/topup-history-label";

type BillingMinUnits = {
  minUnitsPurchaseCard: number;
  minUnitsPurchaseCrypto: number;
};

type PromoTopupAccount = {
  promoTopupCode: string;
  eligible: boolean;
  bonusGranted: boolean;
  bonusPercent: number;
};

type Props = {
  origin: string;
  openExternal: (url: string) => void;
};

export function TelegramTopupTab({ origin, openExternal }: Props) {
  const { t } = useI18n();
  const pp = t.promoPopup;
  const [amount, setAmount] = useState("100");

  const { data: wallet, isLoading: walletLoading } = useQuery<WalletType>({
    queryKey: ["/api/wallet"],
  });

  const { data: minUnits } = useQuery<BillingMinUnits>({
    queryKey: ["/api/billing/min-units"],
    placeholderData: { minUnitsPurchaseCard: 10, minUnitsPurchaseCrypto: 10 },
  });

  const { data: topups, isLoading: topupsLoading } = useQuery<UnitTopup[]>({
    queryKey: ["/api/topups"],
  });

  const { data: promoStatus } = useQuery<PromoTopupAccount>({
    queryKey: ["/api/account/promo-topup"],
    staleTime: 30_000,
  });

  const firstTopupBonusHint = useMemo(() => {
    if (!promoStatus?.eligible || promoStatus.bonusPercent <= 0) return null;
    return pp.message.replace("{percent}", String(promoStatus.bonusPercent));
  }, [promoStatus, pp.message]);

  const cardMin = minUnits?.minUnitsPurchaseCard ?? 10;
  const cryptoMin = minUnits?.minUnitsPurchaseCrypto ?? 10;
  const minToContinue = Math.min(cardMin, cryptoMin);

  const goToCheckout = () => {
    const n = parseInt(amount, 10);
    if (!Number.isFinite(n) || n < minToContinue) return;
    const q = new URLSearchParams({ amount: String(n) });
    if (promoStatus?.eligible && promoStatus.promoTopupCode) {
      q.set("pt", promoStatus.promoTopupCode);
    }
    openExternal(`${origin}/payment/checkout?${q.toString()}`);
  };

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-base font-display font-bold tracking-wide">{t.topup.title}</h2>
        <p className="text-xs text-muted-foreground mt-0.5">{t.topup.subtitle}</p>
      </div>

      {firstTopupBonusHint ? (
        <Alert className="border-amber-500/35 bg-amber-500/10 py-2">
          <AlertDescription className="text-xs leading-relaxed">{firstTopupBonusHint}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardContent className="p-3 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-amber-500/15 flex items-center justify-center shrink-0">
              <Coins className="h-4 w-4 text-amber-500" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{t.topup.currentBalance}</p>
              {walletLoading ? (
                <Skeleton className="h-6 w-20 mt-1" />
              ) : (
                <p className="text-lg font-display font-bold tabular-nums">
                  {wallet?.balanceUnits ?? 0} {t.topup.units}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="tg-topup-amount" className="text-xs font-medium mb-1.5 block">
              {t.topup.amountToAdd}
            </Label>
            <div className="flex gap-2">
              <Input
                id="tg-topup-amount"
                type="number"
                min={minToContinue}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-9"
                data-testid="input-tg-topup-amount"
              />
              <Button
                type="button"
                className="shrink-0"
                onClick={goToCheckout}
                disabled={parseInt(amount, 10) < minToContinue}
                data-testid="button-tg-topup-submit"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">
              {t.topup.minimumByPayment
                .replace("{card}", String(cardMin))
                .replace("{crypto}", String(cryptoMin))}
            </p>
            <p className="text-[10px] text-muted-foreground/90 mt-1">{t.paymentCheckout.continueHint}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[50, 100, 250, 500, 1000].map((v) => (
              <Button
                key={v}
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs normal-case font-description font-semibold tracking-normal [font-variant-numeric:lining-nums_tabular-nums]"
                onClick={() => setAmount(String(v))}
                data-testid={`button-tg-preset-${v}`}
              >
                {v}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-3 pb-2 pt-3">
          <CardTitle className="text-sm font-serif flex items-center gap-2">
            <History className="h-4 w-4" />
            {t.topup.history}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 pb-3 pt-0">
          {topupsLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : topups && topups.length > 0 ? (
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {topups.map((tp) => (
                <div
                  key={tp.id}
                  className="flex items-start justify-between gap-2 p-2 rounded-md bg-muted/50 border border-border/40"
                >
                  <div className="min-w-0">
                    <p className={`text-xs font-medium tabular-nums ${tp.unitsAmount < 0 ? "text-destructive" : ""}`}>
                      {tp.unitsAmount > 0 ? "+" : ""}
                      {tp.unitsAmount} {t.topup.units}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(tp.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant="outline" className="text-[10px] h-5">
                      {topupHistoryMethodLabel(tp, t)}
                    </Badge>
                    <Badge
                      variant={tp.status === "CONFIRMED" ? "default" : "secondary"}
                      className={`text-[10px] h-5 ${tp.status === "CONFIRMED" ? "bg-green-700 text-white" : ""}`}
                    >
                      {tp.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-4">{t.topup.noTopupsYet}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
