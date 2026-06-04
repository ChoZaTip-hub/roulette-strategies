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
import { Loader2, Coins, PlayCircle, StopCircle, LogOut, TrendingUp, Undo2 } from "lucide-react";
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
import { RouletteNumberGrid } from "@/components/roulette-number-grid";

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
        } else {
          toast({ title: t.play.sessionEnded });
        }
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

  if (!sdkReady || authLoading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground text-center">{t.common.loading}</p>
      </div>
    );
  }

  if (!isAuthenticated) {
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
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background pb-8 pt-[max(0.5rem,env(safe-area-inset-top,0px))]">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border/50 bg-background/95 px-3 py-2 backdrop-blur-md">
        <span className="min-w-0 truncate font-display text-sm font-bold tracking-wide">SpinStrategy</span>
        <div className="flex shrink-0 items-center gap-1">
          <LanguageSwitcher />
          {wallet != null && (
            <div className="flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-1">
              <Coins className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-semibold text-amber-400 tabular-nums">{wallet.balanceUnits}</span>
            </div>
          )}
        </div>
      </header>

      <div className="p-3 space-y-4">
        {activeSession ? (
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
                  fifteenMode={Boolean(activeSession.fifteenMode)}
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
        ) : (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t.play.subtitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {playableLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              ) : !playable?.length ? (
                <div className="text-center py-4 space-y-1">
                  <p className="text-sm font-medium">{t.play.noStrategiesAvailable}</p>
                  <p className="text-xs text-muted-foreground">{t.play.purchaseFirst}</p>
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
        )}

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
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3 text-center text-base font-display font-bold tracking-wide">
          <button
            type="button"
            className="casino-gold-text underline decoration-amber-500/45 underline-offset-[5px] hover:opacity-90 active:opacity-80 py-1"
            onClick={() => openExternal(`${origin}/payment`)}
          >
            {t.topup.title}
          </button>
          <span className="text-amber-500/35 select-none" aria-hidden>
            ·
          </span>
          <button
            type="button"
            className="casino-gold-text underline decoration-amber-500/45 underline-offset-[5px] hover:opacity-90 active:opacity-80 py-1"
            onClick={() => openExternal(`${origin}/`)}
          >
            {t.nav.home}
          </button>
        </p>
      </div>
    </div>
  );
}
