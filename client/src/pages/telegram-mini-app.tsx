import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, throwIfResNotOk } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Coins, PlayCircle, StopCircle, LogOut, TrendingUp, Undo2, RotateCcw, Wallet as WalletIcon, Target, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  coerceStrategyRecommendedCount,
  normalizeRouletteRecommendedNumbers,
  getBetSize,
  getMaxBetStepForRecommendedCount,
  getNumberColor,
} from "@shared/schema";
import type { GameSession, GameStep, StrategyPurchase, StrategyVersion } from "@shared/schema";
import { playChipsSound } from "@/lib/sounds";
import type { Wallet } from "@shared/schema";
import { userSidebarFootnote } from "@/lib/user-sidebar-footnote";
import {
  applySessionInputToCache,
  type SessionInputResponse,
} from "@/lib/session-input-cache";
import { LanguageSwitcher } from "@/components/language-switcher";
import { RouletteNumber, RouletteNumberGrid } from "@/components/roulette-number-grid";
import { TelegramTopupTab } from "@/components/telegram-mini-app/topup-tab";
import { TelegramStrategiesTab } from "@/components/telegram-mini-app/strategies-tab";
import { cn } from "@/lib/utils";

type TgTab = "play" | "strategies" | "topup";

const TG_WEBAPP_SCRIPT = "https://telegram.org/js/telegram-web-app.js";

type PurchasedStrategy = StrategyPurchase & {
  strategyName: string;
  strategyVersion: StrategyVersion;
  cooldownUntil: string | null;
  lastSession: { id: number; status: string; winsCount: number; maxWins: number } | null;
};

type ActiveSession = GameSession & {
  strategyName: string;
  strategyDescription: string;
  steps: GameStep[];
  recommendedNumbers: number[];
  recommendedCount?: number;
  strategyPurchaseId?: number | null;
  fifteenMode?: boolean;
  fifteenAnchorIndex?: number;
};

function recommendedForUi(session: ActiveSession): number[] {
  if (session.recommendedCount === undefined || session.recommendedCount === null) {
    return session.recommendedNumbers;
  }
  const cap = coerceStrategyRecommendedCount(session.recommendedCount);
  return normalizeRouletteRecommendedNumbers(session.recommendedNumbers, cap);
}

/** Classic casino-style chip: color by roulette sector + project classic UI font (lining figures). */
function RecommendedNumberChip({ num }: { num: number }) {
  const color = getNumberColor(num);
  const bg =
    color === "red" ? "bg-red-700" : color === "black" ? "bg-gray-900 dark:bg-gray-800" : "bg-green-700";
  return (
    <span
      translate="no"
      className={`inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-full px-2 font-classic text-base font-bold tabular-nums lining-nums tracking-normal text-white ${bg}`}
    >
      {num}
    </span>
  );
}

function openExternal(url: string) {
  const tw = (window as unknown as { Telegram?: { WebApp?: { openLink?: (u: string) => void } } }).Telegram?.WebApp;
  if (tw?.openLink) tw.openLink(url);
  else window.open(url, "_blank", "noopener,noreferrer");
}

export default function TelegramMiniAppPage() {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const { user, refetch: refetchAuth, isAuthenticated, isLoading: authLoading } = useAuth();
  const [sdkReady, setSdkReady] = useState(false);
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [tab, setTab] = useState<TgTab>("play");
  const [maxWinsCompleteOpen, setMaxWinsCompleteOpen] = useState(false);

  useEffect(() => {
    if (document.querySelector(`script[src="${TG_WEBAPP_SCRIPT}"]`)) {
      const tw = (window as unknown as { Telegram?: { WebApp?: { ready: () => void; expand: () => void } } }).Telegram
        ?.WebApp;
      tw?.ready();
      tw?.expand();
      setSdkReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src = TG_WEBAPP_SCRIPT;
    script.async = true;
    script.onload = () => {
      const tw = (window as unknown as { Telegram?: { WebApp?: { ready: () => void; expand: () => void } } }).Telegram
        ?.WebApp;
      tw?.ready();
      tw?.expand();
      setSdkReady(true);
    };
    script.onerror = () => {
      toast({
        title: t.common.error,
        description: "Telegram WebApp script failed to load",
        variant: "destructive",
      });
    };
    document.head.appendChild(script);
  }, [t.common.error, toast]);

  const loginMutation = useMutation({
    mutationFn: async () => {
      const initData = (window as unknown as { Telegram?: { WebApp?: { initData: string } } }).Telegram?.WebApp
        ?.initData;
      if (!initData?.trim()) {
        throw new Error("Open this page from Telegram (Mini App). initData is empty.");
      }
      await apiRequest("POST", "/api/auth/telegram-miniapp", {
        initData,
        acceptedLegal: legalAccepted,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      await refetchAuth();
    },
    onError: (e: Error) => {
      toast({ title: t.auth.telegramAuthFailed, description: e.message, variant: "destructive" });
    },
  });

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      await refetchAuth();
    } catch {
      toast({ title: t.common.error, variant: "destructive" });
    }
  };

  const { data: wallet } = useQuery<Wallet>({
    queryKey: ["/api/wallet"],
    enabled: isAuthenticated,
  });

  const { data: playable, isLoading: playableLoading } = useQuery<PurchasedStrategy[]>({
    queryKey: ["/api/purchases/playable"],
    enabled: isAuthenticated,
  });

  const { data: activeSession } = useQuery<ActiveSession | null>({
    queryKey: ["/api/sessions/active", language],
    queryFn: async () => {
      const res = await fetch(
        `/api/sessions/active?locale=${encodeURIComponent(language)}`,
        { credentials: "include" },
      );
      if (res.status === 401) return null;
      await throwIfResNotOk(res);
      return (await res.json()) as ActiveSession | null;
    },
    enabled: isAuthenticated,
  });

  const startMutation = useMutation({
    mutationFn: async (purchaseId: number) => {
      const res = await apiRequest("POST", "/api/sessions/start", { purchaseId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
    },
    onError: (e: Error) => {
      toast({ title: t.play.cannotStartSession, description: e.message, variant: "destructive" });
    },
  });

  const resumeMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      const res = await apiRequest("POST", "/api/sessions/resume", { sessionId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
    },
    onError: (e: Error) => {
      toast({ title: t.play.error, description: e.message, variant: "destructive" });
    },
  });

  const inputMutation = useMutation({
    mutationFn: async (inputNumber: number) => {
      const res = await apiRequest("POST", "/api/sessions/input", {
        inputNumber,
        locale: language,
      });
      return res.json() as Promise<SessionInputResponse>;
    },
    onSuccess: (data) => {
      if (data.isWin) playChipsSound();
      if (!applySessionInputToCache(queryClient, language, data)) {
        queryClient.invalidateQueries({ queryKey: ["/api/sessions/active", language] });
      }
      if (data.sessionEnded) {
        queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
        queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
        if (data.status === "WON" && data.endedByChipCap) {
          toast({ title: t.play.congratsWinLimit });
        }
        setMaxWinsCompleteOpen(true);
      }
    },
    onError: (e: Error) => {
      toast({ title: t.play.error, description: e.message, variant: "destructive" });
    },
  });

  const undoLastStepMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/sessions/undo-last-step", {});
    },
    onSuccess: async () => {
      const activeRes = await apiRequest(
        "GET",
        `/api/sessions/active?locale=${encodeURIComponent(language)}`,
      );
      const active = (await activeRes.json()) as ActiveSession | null;
      queryClient.setQueryData(["/api/sessions/active", language], active);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    },
    onError: (e: Error) => {
      if (e.message === "UNDO_LIMIT_EXCEEDED") {
        toast({ title: t.play.undoLimitExceeded, variant: "destructive" });
      } else {
        toast({ title: t.play.error, description: e.message, variant: "destructive" });
      }
    },
  });

  const stopMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/sessions/stop", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      toast({ title: t.play.sessionStopped });
    },
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/sessions/clear-history", {});
      return res.json();
    },
    onSuccess: async () => {
      const activeRes = await apiRequest(
        "GET",
        `/api/sessions/active?locale=${encodeURIComponent(language)}`,
      );
      const active = (await activeRes.json()) as ActiveSession | null;
      queryClient.setQueryData(["/api/sessions/active", language], active);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      toast({ title: t.play.roundHistoryCleared });
    },
    onError: (e: Error) => {
      toast({ title: t.play.error, description: e.message, variant: "destructive" });
    },
  });

  const maxBetStep = useMemo(() => {
    if (!activeSession) return 28;
    const cap = coerceStrategyRecommendedCount(activeSession.recommendedCount ?? 5);
    return getMaxBetStepForRecommendedCount(cap);
  }, [activeSession]);

  const betSizeLabel = useMemo(() => {
    if (!activeSession) return "—";
    const cap = coerceStrategyRecommendedCount(activeSession.recommendedCount ?? 5);
    return String(getBetSize(activeSession.stepIndex + 1, cap));
  }, [activeSession]);

  const recommendedOnTable = useMemo(
    () => (activeSession ? recommendedForUi(activeSession) : []),
    [activeSession],
  );

  const currentBetSize = useMemo(() => {
    if (!activeSession) return 1;
    const cap = coerceStrategyRecommendedCount(activeSession.recommendedCount ?? 5);
    return getBetSize(activeSession.stepIndex + 1, cap);
  }, [activeSession]);

  const lastInputNumber = useMemo(() => {
    if (!activeSession?.steps.length) return activeSession?.lastWinningNumber ?? null;
    return activeSession.steps[activeSession.steps.length - 1]?.inputNumber ?? null;
  }, [activeSession]);

  const fifteenActive = Boolean(activeSession?.fifteenMode);

  const rouletteOutside = useMemo(
    () => ({
      first12: t.play.rouletteFirst12,
      second12: t.play.rouletteSecond12,
      third12: t.play.rouletteThird12,
      low: t.play.rouletteLow,
      even: t.play.rouletteEven,
      odd: t.play.rouletteOdd,
      high: t.play.rouletteHigh,
    }),
    [t],
  );

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const hasTelegramInitData = useMemo(() => {
    if (!sdkReady) return false;
    const initData = (window as unknown as { Telegram?: { WebApp?: { initData?: string } } }).Telegram
      ?.WebApp?.initData;
    return Boolean(initData?.trim());
  }, [sdkReady]);

  if (!sdkReady || authLoading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground text-center">{t.common.loading}</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const authOnSiteUrl = `${origin}/auth`;

    if (!hasTelegramInitData) {
      return (
        <div className="flex min-h-dvh flex-col gap-4 p-4 pt-8 bg-background">
          <h1 className="text-lg font-semibold text-center font-display">SpinStrategy</h1>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t.auth.telegramAuthOnSiteTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-snug">{t.auth.telegramAuthOnSiteBody}</p>
              <Button type="button" className="w-full" onClick={() => openExternal(authOnSiteUrl)}>
                {t.auth.telegramAuthOnSiteButton}
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="flex min-h-dvh flex-col gap-4 p-4 pt-8 bg-background">
        <h1 className="text-lg font-semibold text-center font-display">SpinStrategy</h1>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t.auth.telegramSignIn}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground leading-snug">
              {t.auth.telegramLegalRequired}
            </p>
            <div className="flex items-start gap-2">
              <Checkbox
                id="tg-mini-legal"
                checked={legalAccepted}
                onCheckedChange={(c) => setLegalAccepted(c === true)}
              />
              <label htmlFor="tg-mini-legal" className="text-xs leading-snug text-muted-foreground cursor-pointer">
                {t.auth.acceptLegalPrefix}{" "}
                <button
                  type="button"
                  className="text-primary underline"
                  onClick={() => openExternal(`${origin}/legal/privacy`)}
                >
                  {t.auth.privacyPolicy}
                </button>
                {", "}
                <button
                  type="button"
                  className="text-primary underline"
                  onClick={() => openExternal(`${origin}/legal/terms`)}
                >
                  {t.auth.publicOffer}
                </button>{" "}
                {t.auth.andWord}{" "}
                <button
                  type="button"
                  className="text-primary underline"
                  onClick={() => openExternal(`${origin}/legal/disclaimer`)}
                >
                  {t.auth.disclaimerDoc}
                </button>
                .
              </label>
            </div>
            <Button
              type="button"
              className="w-full"
              disabled={!legalAccepted || loginMutation.isPending}
              onClick={() => loginMutation.mutate()}
            >
              {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t.auth.telegramSignIn}
            </Button>
            <Button type="button" variant="outline" className="w-full" onClick={() => openExternal(authOnSiteUrl)}>
              {t.auth.telegramAuthOnSiteButton}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const bottomNav = (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border/50 bg-background/95 backdrop-blur-md pb-[max(0.35rem,env(safe-area-inset-bottom,0px))] pt-1"
      aria-label="Main"
    >
      <div className="grid grid-cols-3 max-w-lg mx-auto">
        {(
          [
            { id: "play" as const, label: t.nav.play, icon: PlayCircle },
            { id: "strategies" as const, label: t.nav.strategies, icon: Target },
            { id: "topup" as const, label: t.nav.topUp, icon: WalletIcon },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 px-1 text-[10px] font-medium transition-colors",
                active ? "text-amber-400" : "text-muted-foreground hover:text-foreground",
              )}
              data-testid={`tab-tg-${id}`}
            >
              <Icon className={cn("h-5 w-5", active && "text-amber-500")} aria-hidden />
              <span className="truncate max-w-full">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-background pt-[max(0.5rem,env(safe-area-inset-top,0px))] pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border/50 bg-background/95 px-3 py-2 backdrop-blur-md">
        <span className="min-w-0 truncate font-display text-sm font-bold tracking-wide">SpinStrategy</span>
        <div className="flex shrink-0 items-center gap-1">
          <LanguageSwitcher />
          {wallet != null && (
            <button
              type="button"
              onClick={() => setTab("topup")}
              className="flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-1 hover:bg-amber-500/15 transition-colors"
              data-testid="button-tg-wallet"
            >
              <Coins className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-semibold text-amber-400 tabular-nums">{wallet.balanceUnits}</span>
            </button>
          )}
        </div>
      </header>

      <div className="p-3 space-y-4">
        {tab === "strategies" ? (
          <TelegramStrategiesTab onPurchased={() => setTab("play")} />
        ) : null}

        {tab === "topup" ? <TelegramTopupTab origin={origin} openExternal={openExternal} /> : null}

        {tab === "play" && activeSession ? (
          <>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base leading-tight">{activeSession.strategyName}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {t.play.step} {activeSession.stepIndex + 1}/{maxBetStep} · {t.play.betSize} {betSizeLabel}
              </p>
              <div className="mt-2 rounded-md border border-border/60 bg-muted/25 px-2.5 py-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-foreground/90">
                    {t.play.winsProgressLabel}: {activeSession.winsCount ?? 0} {t.play.ofWord}{" "}
                    {activeSession.maxWins ?? 1}
                  </span>
                  <Badge variant="secondary" className="h-5 text-[10px] px-2 tabular-nums">
                    {activeSession.winsCount ?? 0}/{activeSession.maxWins ?? 1}
                  </Badge>
                </div>
                <Progress
                  value={Math.min(
                    100,
                    Math.max(
                      0,
                      ((activeSession.winsCount ?? 0) / Math.max(1, activeSession.maxWins ?? 1)) * 100,
                    ),
                  )}
                  className="mt-2 h-1.5 bg-muted"
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{t.play.recommendedNumbers}</p>
                <div className="flex flex-wrap gap-2">
                  {recommendedForUi(activeSession).map((n, i) => (
                    <RecommendedNumberChip key={`${i}-${n}`} num={n} />
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 text-xs text-muted-foreground">{t.play.enterWinningNumber}</p>
                  {activeSession.steps.length > 0 && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0 rounded-md border border-amber-500/35 text-muted-foreground hover:border-amber-500/55 hover:bg-amber-500/10 hover:text-amber-500"
                          disabled={inputMutation.isPending || undoLastStepMutation.isPending}
                          onClick={() => undoLastStepMutation.mutate()}
                          aria-label={t.play.undoLastStepTitle}
                          title={t.play.undoLastStepTitle}
                        >
                          {undoLastStepMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Undo2 className="h-4 w-4 text-white" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" align="end" className="max-w-[16rem] text-xs">
                        {t.play.undoLastStepTitle}
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <RouletteNumberGrid
                  compact
                  showOutsideBets={false}
                  showHighlightLegend={false}
                  onSelect={(num) => inputMutation.mutate(num)}
                  disabled={inputMutation.isPending}
                  recommendedNumbers={recommendedOnTable}
                  chipsPerNumber={currentBetSize}
                  lastInputNumber={lastInputNumber}
                  highlightedText={t.play.highlightedRecommended}
                  rouletteOutside={rouletteOutside}
                  fifteenMode={fifteenActive}
                  fifteenAnchorIndex={activeSession.fifteenAnchorIndex ?? 0}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={stopMutation.isPending}
                onClick={() => stopMutation.mutate()}
              >
                <StopCircle className="mr-2 h-4 w-4" />
                {t.play.stopSession}
              </Button>
            </CardContent>
          </Card>

          {activeSession.steps.length > 0 && (
            <Card>
              <CardHeader className="px-3 pb-2">
                <CardTitle className="text-sm font-display tracking-wide flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-md p-1 -m-1 text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
                    onClick={() => clearHistoryMutation.mutate()}
                    disabled={clearHistoryMutation.isPending}
                    aria-label={t.play.clearRoundHistory}
                    title={t.play.clearRoundHistory}
                    data-testid="button-clear-round-history-tg"
                  >
                    {clearHistoryMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RotateCcw className="h-4 w-4" />
                    )}
                  </button>
                  <span className="flex items-center gap-2 min-w-0">
                    {t.play.roundHistory}
                    <Badge variant="secondary" className="h-5 text-[10px] px-2 tabular-nums">
                      {activeSession.steps.length}
                    </Badge>
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-3 pb-3 pt-0">
                <div className="space-y-1 max-h-56 overflow-y-auto">
                  {[...activeSession.steps].reverse().map((step, idx) => (
                    <div
                      key={step.id}
                      className={`flex items-center justify-between gap-2 p-2 rounded-md ${step.isWin ? "bg-green-500/10" : "bg-muted/50"}`}
                      data-testid={`history-step-tg-${step.id}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] text-muted-foreground w-4 text-right shrink-0 tabular-nums">
                          #{activeSession.steps.length - idx}
                        </span>
                        <RouletteNumber num={step.inputNumber} size="sm" />
                        <span className="text-xs text-muted-foreground truncate">
                          {fifteenActive && (step.recommendedNumbers as number[]).length === 15
                            ? `${step.betSize}×15`
                            : `${step.betSize}x${(step.recommendedNumbers as number[]).length}`}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {step.isWin ? (
                          <Badge className="bg-green-700 text-white text-[10px]">{t.play.win}</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">
                            {t.play.miss}
                          </Badge>
                        )}
                        <span
                          className={`text-xs font-mono font-bold min-w-10 text-right tabular-nums ${step.balanceAfter >= 0 ? "text-green-500" : "text-red-500"}`}
                        >
                          {step.balanceAfter >= 0 ? "+" : ""}
                          {step.balanceAfter}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          </>
        ) : tab === "play" ? (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t.play.subtitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {playableLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              ) : !playable?.length ? (
                <div className="text-center py-4 space-y-2">
                  <p className="text-sm font-medium">{t.play.noStrategiesAvailable}</p>
                  <p className="text-xs text-muted-foreground">{t.play.purchaseFirst}</p>
                  <Button type="button" size="sm" variant="outline" onClick={() => setTab("strategies")}>
                    {t.nav.strategies}
                  </Button>
                </div>
              ) : (
                playable.map((p) => {
                  const v = p.strategyVersion;
                  const wins = p.lastSession?.winsCount ?? 0;
                  const maxWins = p.lastSession?.maxWins ?? v.maxWins ?? 1;
                  return (
                  <div key={p.id} className="flex flex-col gap-2 rounded-lg border border-border/50 p-3">
                    <div className="font-medium text-sm">{p.strategyName}</div>
                    <div className="text-xs text-muted-foreground mb-1">v{v.versionNumber}</div>
                    <div className="rounded-md border border-border/50 bg-muted/20 px-2 py-2 mb-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-foreground/90">
                          <TrendingUp className="h-3 w-3 shrink-0 text-green-500" aria-hidden />
                          {t.play.winsProgressLabel}
                        </span>
                        <Badge variant="secondary" className="h-5 text-[10px] px-2 tabular-nums">
                          {wins}/{maxWins}
                        </Badge>
                      </div>
                      <Progress
                        value={Math.min(100, Math.max(0, (wins / Math.max(1, maxWins)) * 100))}
                        className="mt-2 h-1.5 bg-muted"
                      />
                    </div>
                    {p.lastSession?.status === "STOPPED" ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => resumeMutation.mutate(p.lastSession!.id)}
                        disabled={resumeMutation.isPending || startMutation.isPending}
                      >
                        <PlayCircle className="mr-2 h-4 w-4" />
                        {t.play.resumeSession}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => startMutation.mutate(p.id)}
                        disabled={startMutation.isPending || resumeMutation.isPending}
                      >
                        <PlayCircle className="mr-2 h-4 w-4" />
                        {t.play.startSession}
                      </Button>
                    )}
                  </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        ) : null}

        {isAuthenticated && user ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-card/40 px-3 py-2">
            <span className="min-w-0 truncate text-xs font-medium text-amber-500/85">
              {userSidebarFootnote(user, t.adminUsers.telegramLoginById)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 shrink-0 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.nav.logOut}
            </Button>
          </div>
        ) : null}
      </div>
      {bottomNav}
      <Dialog open={maxWinsCompleteOpen} onOpenChange={setMaxWinsCompleteOpen}>
        <DialogContent
          className="z-[100] max-w-[420px] gap-0 border border-amber-500/35 bg-card p-0 pt-12 pb-6 shadow-[0_0_40px_rgba(245,158,11,0.15)] sm:rounded-2xl"
          data-testid="dialog-strategy-max-wins-complete"
        >
          <DialogHeader className="space-y-4 px-6 text-center sm:text-center">
            <div className="mx-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-amber-400/50 bg-gradient-to-b from-amber-500/20 to-amber-950/25">
              <Trophy className="h-7 w-7 text-amber-500" aria-hidden />
            </div>
            <DialogTitle className="font-display text-xl font-bold tracking-tight casino-gold-text">
              {t.play.maxWinsCompleteTitle}
            </DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed text-muted-foreground">
              {t.play.maxWinsCompleteDescription}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 px-6">
            <Button
              type="button"
              size="lg"
              className="w-full font-display shadow-md shadow-amber-900/20"
              data-testid="button-max-wins-complete-to-strategies"
              onClick={() => {
                setMaxWinsCompleteOpen(false);
                setTab("strategies");
              }}
            >
              {t.play.maxWinsCompleteCta}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
