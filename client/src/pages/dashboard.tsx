import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Wallet, ShoppingBag, PlayCircle, TrendingUp, Plus, ArrowRight, Coins } from "lucide-react";
import type { Wallet as WalletType, StrategyPurchase, GameSession } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { data: wallet, isLoading: walletLoading } = useQuery<WalletType>({
    queryKey: ["/api/wallet"],
  });

  const { data: purchases, isLoading: purchasesLoading } = useQuery<(StrategyPurchase & { strategyName: string })[]>({
    queryKey: ["/api/purchases"],
  });

  const { data: sessions, isLoading: sessionsLoading } = useQuery<(GameSession & { strategyName: string })[]>({
    queryKey: ["/api/sessions"],
  });

  const formatRemainingTime = (expiry: unknown) => {
    if (!expiry) return "";
    const expiryTs = new Date(expiry as any).getTime();
    const diffMs = expiryTs - nowTs;
    if (!Number.isFinite(diffMs) || diffMs <= 0) return "00:00:00";
    const totalSeconds = Math.floor(diffMs / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const getPurchaseExpiry = (p: StrategyPurchase) => {
    if (p.expiresAt) return p.expiresAt;
    if (p.purchasedAt) {
      return new Date(new Date(p.purchasedAt as any).getTime() + 24 * 60 * 60 * 1000).toISOString();
    }
    return null;
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-display font-bold tracking-wide" data-testid="text-dashboard-title">{t.dashboard.title}</h1>
        <p className="text-sm text-muted-foreground truncate">
          {t.dashboard.welcomeBack}, {user?.email ?? user?.phone ?? ""}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6 sm:mb-8">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-sm text-muted-foreground">{t.dashboard.unitBalance}</p>
                {walletLoading ? (
                  <Skeleton className="h-6 sm:h-8 w-12 sm:w-20 mt-1" />
                ) : (
                  <p className="text-lg sm:text-2xl font-display font-bold" data-testid="text-balance">{wallet?.balanceUnits ?? 0}</p>
                )}
                {!walletLoading && (
                  <p className="text-[10px] sm:text-xs text-muted-foreground leading-snug mt-1">{t.billing.unitUsdParity}</p>
                )}
              </div>
              <div className="hidden sm:flex h-10 w-10 rounded-md bg-amber-500/15 items-center justify-center flex-shrink-0">
                <Coins className="h-5 w-5 text-amber-500" />
              </div>
            </div>
            <Link href="/payment">
              <Button variant="outline" size="sm" className="w-full mt-2 sm:mt-3" data-testid="button-topup">
                <Plus className="h-3 w-3 mr-1" /> <span className="hidden sm:inline">{t.dashboard.topUp}</span><span className="sm:hidden">+</span>
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-sm text-muted-foreground">{t.dashboard.purchasedStrategies}</p>
                {purchasesLoading ? (
                  <Skeleton className="h-6 sm:h-8 w-8 sm:w-12 mt-1" />
                ) : (
                  <p className="text-lg sm:text-2xl font-display font-bold" data-testid="text-purchase-count">{purchases?.length ?? 0}</p>
                )}
              </div>
              <div className="hidden sm:flex h-10 w-10 rounded-md bg-red-600/15 items-center justify-center flex-shrink-0">
                <ShoppingBag className="h-5 w-5 text-red-500" />
              </div>
            </div>
            <Link href="/strategies">
              <Button variant="outline" size="sm" className="w-full mt-2 sm:mt-3" data-testid="button-browse-strategies">
                <span className="truncate">{t.dashboard.browse}</span> <ArrowRight className="h-3 w-3 ml-1 flex-shrink-0" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-sm text-muted-foreground">{t.dashboard.activeSessions}</p>
                {sessionsLoading ? (
                  <Skeleton className="h-6 sm:h-8 w-8 sm:w-12 mt-1" />
                ) : (
                  <p className="text-lg sm:text-2xl font-display font-bold" data-testid="text-session-count">
                    {sessions?.filter((s) => s.status === "ACTIVE").length ?? 0}
                  </p>
                )}
              </div>
              <div className="hidden sm:flex h-10 w-10 rounded-md bg-green-600/15 items-center justify-center flex-shrink-0">
                <PlayCircle className="h-5 w-5 text-green-500" />
              </div>
            </div>
            <Link href="/play">
              <Button variant="outline" size="sm" className="w-full mt-2 sm:mt-3" data-testid="button-play">
                <span className="truncate">{t.dashboard.play}</span> <ArrowRight className="h-3 w-3 ml-1 flex-shrink-0" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 sm:px-6 pb-2 sm:pb-3">
            <CardTitle className="text-sm sm:text-base font-serif">{t.dashboard.recentPurchases}</CardTitle>
            <Link href="/strategies">
              <Button variant="ghost" size="sm">{t.dashboard.viewAll}</Button>
            </Link>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {purchasesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : purchases && purchases.length > 0 ? (
              <div className="space-y-1.5 sm:space-y-2">
                {purchases.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 p-2 rounded-md bg-muted/50">
                    <div className="flex items-center gap-2 min-w-0">
                      <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs sm:text-sm font-medium truncate">{p.strategyName}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <Badge variant="secondary" className="text-[10px] sm:text-xs">{p.priceUnits} {t.dashboard.units}</Badge>
                      {getPurchaseExpiry(p) && (
                        <span className="text-[10px] sm:text-xs text-amber-300/90">
                          {t.strategies.remainingTime} {formatRemainingTime(getPurchaseExpiry(p))}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground text-center py-6">{t.dashboard.noPurchasesYet}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 sm:px-6 pb-2 sm:pb-3">
            <CardTitle className="text-sm sm:text-base font-serif">{t.dashboard.gameSessions}</CardTitle>
            <Link href="/play">
              <Button variant="ghost" size="sm">{t.dashboard.viewAll}</Button>
            </Link>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {sessionsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : sessions && sessions.length > 0 ? (
              <div className="space-y-1.5 sm:space-y-2">
                {sessions.slice(0, 5).map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 p-2 rounded-md bg-muted/50">
                    <div className="flex items-center gap-2 min-w-0">
                      <PlayCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs sm:text-sm font-medium truncate">{s.strategyName}</span>
                    </div>
                    <Badge
                      variant={
                        s.status === "ACTIVE" ? "default" :
                        s.status === "WON" ? "default" :
                        "secondary"
                      }
                      className={`flex-shrink-0 text-[10px] sm:text-xs ${
                        s.status === "WON" ? "bg-green-700 text-white" :
                        s.status === "LOST" ? "bg-red-700 text-white" :
                        ""
                      }`}
                    >
                      {s.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground text-center py-6">{t.dashboard.noSessionsYet}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
