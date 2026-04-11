import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { History, Plus, Coins, Wallet } from "lucide-react";
import type { Wallet as WalletType, UnitTopup } from "@shared/schema";

export default function TopupPage() {
  const [, navigate] = useLocation();
  const { t } = useI18n();
  const [amount, setAmount] = useState("100");

  const { data: wallet, isLoading: walletLoading } = useQuery<WalletType>({
    queryKey: ["/api/wallet"],
  });

  const { data: topups, isLoading: topupsLoading } = useQuery<UnitTopup[]>({
    queryKey: ["/api/topups"],
  });

  const goToCheckout = () => {
    const n = parseInt(amount, 10);
    if (!Number.isFinite(n) || n < 10) return;
    navigate(`/payment/checkout?amount=${n}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-2 sm:mb-4">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-md bg-amber-500/15 flex items-center justify-center flex-shrink-0">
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
                min="10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                data-testid="input-topup-amount"
              />
              <Button
                onClick={goToCheckout}
                disabled={parseInt(amount, 10) < 10}
                data-testid="button-topup-submit"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-2">{t.topup.minimum}</p>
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
                <div key={tp.id} className="flex items-center justify-between gap-2 sm:gap-3 p-2 sm:p-3 rounded-md bg-muted/50">
                  <div className="min-w-0">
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
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                    {tp.note && <span className="text-[10px] sm:text-xs text-muted-foreground hidden sm:inline">{tp.note}</span>}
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
