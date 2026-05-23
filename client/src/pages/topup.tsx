import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { History, Plus, Coins, Wallet } from "lucide-react";
import type { Wallet as WalletType, UnitTopup } from "@shared/schema";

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

export default function TopupPage() {
  const [, navigate] = useLocation();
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

  useEffect(() => {
    if (!promoStatus?.eligible || !promoStatus.promoTopupCode) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("pt")?.trim()) return;
    params.set("pt", promoStatus.promoTopupCode);
    navigate(`/payment?${params.toString()}`, { replace: true });
  }, [promoStatus?.eligible, promoStatus?.promoTopupCode, navigate]);

  const cardMin = minUnits?.minUnitsPurchaseCard ?? 10;
  const cryptoMin = minUnits?.minUnitsPurchaseCrypto ?? 10;
  const minToContinue = Math.min(cardMin, cryptoMin);

  const goToCheckout = () => {
    const n = parseInt(amount, 10);
    if (!Number.isFinite(n) || n < minToContinue) return;
    const pt =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pt")?.trim()
        : "";
    const q = new URLSearchParams({ amount: String(n) });
    if (pt) q.set("pt", pt);
    navigate(`/payment/checkout?${q.toString()}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1
          className="inline-flex items-center gap-2 text-xl sm:text-2xl font-display font-bold tracking-wide"
          data-testid="text-topup-title"
        >
          <Wallet className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/80" aria-hidden />
          <span>{t.topup.title}</span>
        </h1>
        <p className="text-sm text-muted-foreground">{t.topup.subtitle}</p>
        <p className="text-xs text-muted-foreground/90 mt-2 max-w-xl leading-relaxed">{t.billing.unitUsdParity}</p>
      </div>

      {firstTopupBonusHint ? (
        <Alert className="mb-4 sm:mb-6 border-amber-500/35 bg-amber-500/10">
          <AlertDescription className="text-sm leading-relaxed">{firstTopupBonusHint}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-2 sm:mb-4">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-md bg-amber-500/15 flex items-center justify-center shrink-0">
                <Coins className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground">{t.topup.currentBalance}</p>
                {walletLoading ? (
                  <Skeleton className="h-6 sm:h-7 w-20" />
                ) : (
                  <p className="text-lg sm:text-xl font-display font-bold" data-testid="text-topup-balance">
                    {wallet?.balanceUnits ?? 0} {t.topup.units}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm text-muted-foreground mb-4">{t.paymentCheckout.continueHint}</p>
            <Label htmlFor="amount" className="text-xs sm:text-sm font-medium mb-2 block">
              {t.topup.amountToAdd}
            </Label>
            <div className="flex gap-2">
              <Input
                id="amount"
                type="number"
                min={minToContinue}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                data-testid="input-topup-amount"
              />
              <Button
                onClick={goToCheckout}
                disabled={parseInt(amount, 10) < minToContinue}
                data-testid="button-topup-submit"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-2">
              {t.topup.minimumByPayment
                .replace("{card}", String(cardMin))
                .replace("{crypto}", String(cryptoMin))}
            </p>
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-3">
              {[50, 100, 250, 500, 1000].map((v) => (
                <Button
                  key={v}
                  variant="outline"
                  size="sm"
                  onClick={() => setAmount(String(v))}
                  data-testid={`button-preset-${v}`}
                  className="normal-case font-description font-semibold tracking-normal"
                >
                  {v}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-3 sm:px-6 pb-2 sm:pb-3">
          <CardTitle className="text-sm sm:text-base font-serif flex items-center gap-2">
            <History className="h-4 w-4" /> {t.topup.history}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
          {topupsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : topups && topups.length > 0 ? (
            <div className="space-y-1.5 sm:space-y-2">
              {topups.map((tp) => (
                <div
                  key={tp.id}
                  className="flex flex-col gap-2 p-2 sm:p-3 rounded-md bg-muted/50 border border-border/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 shrink-0">
                      <p
                        className={`text-xs sm:text-sm font-medium ${tp.unitsAmount < 0 ? "text-destructive" : ""}`}
                      >
                        {tp.unitsAmount > 0 ? "+" : ""}
                        {tp.unitsAmount} {t.topup.units}
                      </p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">
                        {new Date(tp.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap justify-end">
                      <Badge variant="outline" className="text-[10px] sm:text-xs">
                        {tp.paymentMethod === "CRYPTO" ? t.topup.methodCrypto : tp.paymentMethod === "ADMIN" ? t.topup.methodAdmin : t.topup.methodCard}
                      </Badge>
                      <Badge
                        variant={tp.status === "CONFIRMED" ? "default" : "secondary"}
                        className={`text-[10px] sm:text-xs ${tp.status === "CONFIRMED" ? "bg-green-700 text-white" : ""}`}
                      >
                        {tp.status}
                      </Badge>
                    </div>
                  </div>
                  {tp.note ? (
                    <p
                      className="text-[10px] sm:text-xs text-muted-foreground font-mono break-all [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden leading-snug pr-0.5"
                      title={tp.note}
                    >
                      {tp.note}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-muted-foreground text-center py-6">{t.topup.noTopupsYet}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
