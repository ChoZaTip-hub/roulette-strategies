import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, throwIfResNotOk } from "@/lib/queryClient";
import { useI18n, chipsWordRu } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import StrategyDescriptionHint from "@/components/strategy-description-hint";
import { useToast } from "@/hooks/use-toast";
import {
  PlayCircle,
  StopCircle,
  TrendingUp,
  Loader2,
  RotateCcw,
  CircleDot,
  Flame,
  Coins,
  Smartphone,
  X,
  Trophy,
  Undo2,
} from "lucide-react";
import {
  getNumberColor,
  getBetSize,
  getMaxBetStepForRecommendedCount,
  ROULETTE_NUMBERS,
  normalizeRouletteRecommendedNumbers,
  coerceStrategyRecommendedCount,
  fifteenModeCardNumbers,
  fifteenModeCellHighlight,
} from "@shared/schema";
import { playChipsSound } from "@/lib/sounds";
import type { GameSession, GameStep, StrategyPurchase, StrategyVersion } from "@shared/schema";
import { pickLocalizedStrategyDescription } from "@shared/strategyDescription";
import {
  applySessionInputToCache,
  type SessionInputResponse,
} from "@/lib/session-input-cache";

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
  /** Strategy preset (2,3,5,6,…); caps what is shown on the table and in the recommendation row */
  recommendedCount?: number;
  /** Привязка сессии к конкретной строке покупки (дубликаты одной версии). */
  strategyPurchaseId?: number | null;
};

function recommendedNumbersForPlayUi(session: ActiveSession): number[] {
  if (session.recommendedCount === undefined || session.recommendedCount === null) {
    return session.recommendedNumbers;
  }
  const cap = coerceStrategyRecommendedCount(session.recommendedCount);
  return normalizeRouletteRecommendedNumbers(session.recommendedNumbers, cap);
}

const WIN_FIREWORK_COLORS = ["#fbbf24", "#f59e0b", "#fcd34d", "#ef4444", "#22c55e", "#ffffff", "#fde047"];

function useIsMobilePortrait() {
  const [v, setV] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(max-width: 1023px)").matches &&
      window.matchMedia("(orientation: portrait)").matches
    );
  });
  useEffect(() => {
    const q = () => {
      setV(
        window.matchMedia("(max-width: 1023px)").matches &&
          window.matchMedia("(orientation: portrait)").matches,
      );
    };
    const m1 = window.matchMedia("(max-width: 1023px)");
    const m2 = window.matchMedia("(orientation: portrait)");
    m1.addEventListener("change", q);
    m2.addEventListener("change", q);
    return () => {
      m1.removeEventListener("change", q);
      m2.removeEventListener("change", q);
    };
  }, []);
  return v;
}

function LandscapeIntroOverlay({
  hint,
  closeLabel,
  onClose,
}: {
  hint: string;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="landscape-intro-hint"
      className="fixed inset-0 z-60 flex flex-col items-center justify-center gap-6 px-5 py-8 bg-background/75 backdrop-blur-md"
      data-testid="overlay-landscape-intro"
    >
      <div className="flex flex-col items-center gap-5 max-w-sm w-full text-center">
        <div className="flex h-44 w-44 shrink-0 items-center justify-center overflow-visible" aria-hidden>
          <div className="animate-play-phone-rotate flex items-center justify-center">
            <div className="flex h-35 w-19 flex-col items-center gap-1 rounded-[1.35rem] border-[3px] border-amber-500/75 bg-card/95 px-2 pb-2 pt-2 shadow-xl">
              <div className="h-2 w-10 rounded-full bg-muted-foreground/25" />
              <div className="min-h-0 flex-1 w-full rounded-lg bg-linear-to-b from-muted/90 to-muted/40" />
              <div className="h-2 w-9 rounded-full bg-foreground/15" />
            </div>
          </div>
        </div>
        <p id="landscape-intro-hint" className="text-sm text-foreground font-description leading-snug px-1">
          {hint}
        </p>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="min-w-44"
          onClick={onClose}
          data-testid="button-landscape-intro-close"
        >
          {closeLabel}
        </Button>
      </div>
    </div>
  );
}

function WinFirework({ active }: { active: boolean }) {
  const particles = useMemo(() => {
    if (!active) return [];
    return Array.from({ length: 56 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 90 + Math.random() * 160;
      const fx = Math.cos(angle) * dist;
      const fy = Math.sin(angle) * dist;
      return {
        fx: `${fx}px`,
        fy: `${fy}px`,
        color: WIN_FIREWORK_COLORS[Math.floor(Math.random() * WIN_FIREWORK_COLORS.length)],
        size: 4 + Math.random() * 6,
        delay: Math.random() * 0.2,
      };
    });
  }, [active]);

  if (!active || particles.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
      aria-hidden
    >
      <div className="absolute left-1/2 top-1/2 w-0 h-0">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full shadow-lg animate-win-firework"
            style={{
              left: "50%",
              top: "50%",
              width: p.size,
              height: p.size,
              marginLeft: -p.size / 2,
              marginTop: -p.size / 2,
              background: p.color,
              ["--fx" as string]: p.fx,
              ["--fy" as string]: p.fy,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function RouletteNumber({ num, size = "md" }: { num: number; size?: "sm" | "md" | "lg" }) {
  const color = getNumberColor(num);
  const sizeClasses = {
    sm: "h-6 w-6 text-xs",
    md: "h-8 w-8 text-sm",
    lg: "h-10 w-10 text-base",
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0 relative ${
        color === "red" ? "bg-red-700" : color === "black" ? "bg-gray-900 dark:bg-gray-800" : "bg-green-700"
      }`}
      data-testid={`roulette-number-${num}`}
    >
      {num}
    </div>
  );
}

function BetChip({ amount, size = "sm" }: { amount: number; size?: "xs" | "sm" }) {
  const { t, language } = useI18n();
  const sizeClasses = size === "xs" ? "w-5 h-5 text-[10px]" : "w-6 h-6 sm:w-7 sm:h-7 text-xs";
  const chipTitle =
    language === "ru" ? `${amount} ${chipsWordRu(amount)}` : `${amount} ${t.play.chips}`;
  return (
    <div
      className={`bet-chip ${sizeClasses} rounded-full flex items-center justify-center shrink-0`}
      title={chipTitle}
    >
      <span className="bet-chip-number">{amount}</span>
    </div>
  );
}

function RouletteNumberGrid({
  onSelect,
  disabled,
  recommendedNumbers = [],
  chipsPerNumber = 1,
  lastInputNumber,
  highlightedText,
  rouletteOutside,
  fifteenMode = false,
  fifteenAnchorIndex = 0,
}: {
  onSelect: (n: number) => void;
  disabled: boolean;
  recommendedNumbers?: number[];
  chipsPerNumber?: number;
  lastInputNumber?: number | null;
  highlightedText?: string;
  rouletteOutside: {
    first12: string;
    second12: string;
    third12: string;
    low: string;
    even: string;
    odd: string;
    high: string;
  };
  fifteenMode?: boolean;
  fifteenAnchorIndex?: number;
}) {
  const redNumbers = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

  const row3 = [3,6,9,12,15,18,21,24,27,30,33,36];
  const row2 = [2,5,8,11,14,17,20,23,26,29,32,35];
  const row1 = [1,4,7,10,13,16,19,22,25,28,31,34];

  const getCellColor = (num: number) => {
    if (num === 0) return "roulette-cell-green";
    return redNumbers.includes(num) ? "roulette-cell-red" : "roulette-cell-black";
  };

  const recommendedCountAt = (num: number) => recommendedNumbers.filter((n) => n === num).length;

  const recommendClassForCell = (num: number, recCount: number): string => {
    if (recCount <= 0) return "";
    if (fifteenMode && recommendedNumbers.length > 0) {
      const tier = fifteenModeCellHighlight(num, recommendedNumbers, fifteenAnchorIndex);
      if (tier === "primary") return "roulette-cell-fifteen-primary";
      if (tier === "secondary") return "roulette-cell-fifteen-secondary";
    }
    return "roulette-cell-recommended";
  };

  const renderCell = (num: number, extraClass = "") => {
    const recCount = recommendedCountAt(num);
    const chipTotal = chipsPerNumber * recCount;
    const recClass = recommendClassForCell(num, recCount);
    return (
    <button
      key={num}
      onClick={() => onSelect(num)}
      disabled={disabled}
      className={`roulette-cell ${getCellColor(num)} ${recClass} ${lastInputNumber === num ? "roulette-cell-flash" : ""} ${extraClass} flex flex-col items-center justify-center gap-0.5 text-white font-bold text-sm sm:text-base select-none disabled:opacity-50 disabled:cursor-not-allowed relative`}
      data-testid={`button-input-${num}`}
    >
      <span className="relative z-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">{num}</span>
      {recCount > 0 && (
        <BetChip amount={chipTotal} size={num === 0 ? "xs" : "sm"} />
      )}
    </button>
    );
  };

  return (
    <div className="roulette-table-border rounded-md" data-testid="roulette-table">
      <div className="roulette-table rounded-sm p-2 sm:p-4">
        <div
          className="grid"
          style={{
            gridTemplateColumns: "minmax(1.8rem, 2.5rem) repeat(12, 1fr)",
            gridTemplateRows: "repeat(3, minmax(2.8rem, 1fr))",
          }}
        >
          {renderCell(0, "row-span-3")}
          {row3.map((num) => renderCell(num))}
          {row2.map((num) => renderCell(num))}
          {row1.map((num) => renderCell(num))}
        </div>

        <div className="grid grid-cols-3">
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold tracking-wider uppercase py-2 sm:py-2 border border-white/8">
            {rouletteOutside.first12}
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold tracking-wider uppercase py-2 sm:py-2 border border-white/8">
            {rouletteOutside.second12}
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold tracking-wider uppercase py-2 sm:py-2 border border-white/8">
            {rouletteOutside.third12}
          </div>
        </div>

        <div className="grid grid-cols-6">
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">{rouletteOutside.low}</div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">{rouletteOutside.even}</div>
          <div className="flex items-center justify-center py-1.5 sm:py-1.5 border border-white/8">
            <div className="w-3 h-3 rounded-sm bg-red-600 shadow-xs" />
          </div>
          <div className="flex items-center justify-center py-1.5 sm:py-1.5 border border-white/8">
            <div className="w-3 h-3 rounded-sm bg-gray-800 shadow-xs" />
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">{rouletteOutside.odd}</div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">{rouletteOutside.high}</div>
        </div>

        {recommendedNumbers.length > 0 && !fifteenMode && highlightedText ? (
          <div className="mt-3 flex items-center gap-2 px-1">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-amber-300/80 text-xs font-medium tracking-wide">
              {highlightedText}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function PlayPage() {
  const { toast } = useToast();
  const { t, language } = useI18n();
  const [discardConfirmPurchaseId, setDiscardConfirmPurchaseId] = useState<number | null>(null);
  const rouletteOutside = {
    first12: t.play.rouletteFirst12,
    second12: t.play.rouletteSecond12,
    third12: t.play.rouletteThird12,
    low: t.play.rouletteLow,
    even: t.play.rouletteEven,
    odd: t.play.rouletteOdd,
    high: t.play.rouletteHigh,
  };
  const [selectedStrategyVersionId, setSelectedStrategyVersionId] = useState<string>("");
  const [showFirework, setShowFirework] = useState(false);
  const [maxWinsCompleteOpen, setMaxWinsCompleteOpen] = useState(false);
  const [landscapeIntroDismissed, setLandscapeIntroDismissed] = useState(false);
  const landscapeIntroSessionRef = useRef<number | null>(null);
  const isMobilePortrait = useIsMobilePortrait();

  const { data: purchased, isLoading: purchasedLoading } = useQuery<PurchasedStrategy[]>({
    queryKey: ["/api/purchases/playable"],
    refetchOnMount: "always",
  });

  const { data: activeSession, isLoading: sessionLoading, refetch: refetchSession } = useQuery<ActiveSession | null>({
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
  });

  const startMutation = useMutation({
    mutationFn: async (purchaseId: number) => {
      const res = await apiRequest("POST", "/api/sessions/start", { purchaseId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    },
    onError: (error: Error) => {
      toast({ title: t.play.cannotStartSession, description: error.message, variant: "destructive" });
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
      if (data.isWin) {
        playChipsSound();
        setShowFirework(true);
        setTimeout(() => setShowFirework(false), 2200);
      }
      if (!applySessionInputToCache(queryClient, language, data)) {
        queryClient.invalidateQueries({ queryKey: ["/api/sessions/active", language] });
      }
      if (data.sessionEnded) {
        queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
        // Purchase becomes invalid when the session ends (WON/LOST),
        // so refresh "owned" lists across the app.
        queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
        queryClient.invalidateQueries({ queryKey: ["/api/purchases"] });
        queryClient.invalidateQueries({ queryKey: ["/api/strategies/available"] });

        if (data.status === "WON") {
          if (data.endedByChipCap) {
            toast({ title: t.play.congratsWinLimit });
          } else {
            setMaxWinsCompleteOpen(true);
          }
        } else {
          toast({ title: t.play.sessionEnded });
        }
      }
    },
    onError: (error: Error) => {
      toast({ title: t.play.error, description: error.message, variant: "destructive" });
    },
  });

  const undoLastStepMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/sessions/undo-last-step", {});
    },
    onSuccess: async () => {
      setShowFirework(false);
      const activeRes = await apiRequest(
        "GET",
        `/api/sessions/active?locale=${encodeURIComponent(language)}`,
      );
      const active = (await activeRes.json()) as ActiveSession | null;
      queryClient.setQueryData(["/api/sessions/active", language], active);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    },
    onError: (error: Error) => {
      if (error.message === "UNDO_LIMIT_EXCEEDED") {
        toast({ title: t.play.undoLimitExceeded, variant: "destructive" });
      } else {
        toast({ title: t.play.error, description: error.message, variant: "destructive" });
      }
    },
  });

  const stopMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/sessions/stop", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      toast({ title: t.play.sessionStopped });
    },
  });

  const resumeMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      const res = await apiRequest("POST", "/api/sessions/resume", { sessionId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
    },
    onError: (error: Error) => {
      toast({ title: t.play.error, description: error.message, variant: "destructive" });
    },
  });

  const discardPlayablePurchaseMutation = useMutation({
    mutationFn: async (purchaseId: number) => {
      const res = await apiRequest("DELETE", `/api/purchases/playable/${purchaseId}`);
      return res.json();
    },
    onSuccess: () => {
      setDiscardConfirmPurchaseId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/available"] });
      toast({ title: t.play.discardPurchaseSuccess });
    },
    onError: (error: Error) => {
      toast({ title: t.play.error, description: error.message, variant: "destructive" });
    },
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/sessions/clear-history", {});
      return res.json();
    },
    onSuccess: async () => {
      const [activeRes, sessionsRes] = await Promise.all([
        apiRequest("GET", `/api/sessions/active?locale=${encodeURIComponent(language)}`),
        apiRequest("GET", "/api/sessions"),
      ]);
      const active = (await activeRes.json()) as ActiveSession | null;
      const sessions = (await sessionsRes.json()) as (GameSession & { strategyName: string })[];
      queryClient.setQueryData(["/api/sessions/active", language], active);
      queryClient.setQueryData(["/api/sessions"], sessions);
      toast({ title: t.play.roundHistoryCleared });
    },
    onError: (error: Error) => {
      toast({ title: t.play.error, description: error.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (!activeSession) return;
    if (landscapeIntroSessionRef.current !== activeSession.id) {
      landscapeIntroSessionRef.current = activeSession.id;
      setLandscapeIntroDismissed(false);
    }
  }, [activeSession?.id]);

  const showLandscapeIntro =
    Boolean(activeSession) && !landscapeIntroDismissed && isMobilePortrait;

  useEffect(() => {
    if (!showLandscapeIntro) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showLandscapeIntro]);

  const maxWinsCompleteDialog = (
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
            asChild
            size="lg"
            className="w-full font-display shadow-md shadow-amber-900/20"
            data-testid="button-max-wins-complete-to-strategies"
          >
            <Link href="/strategies" onClick={() => setMaxWinsCompleteOpen(false)}>
              {t.play.maxWinsCompleteCta}
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  if (purchasedLoading || sessionLoading) {
    return (
      <>
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
        {maxWinsCompleteDialog}
      </>
    );
  }

  if (activeSession) {
    const session = activeSession;
    const lastStep = session.steps.length > 0 ? session.steps[session.steps.length - 1] : null;
    const progressionPreset = coerceStrategyRecommendedCount(session.recommendedCount);
    const progressionLength = getMaxBetStepForRecommendedCount(progressionPreset);
    const recommendedForUi = recommendedNumbersForPlayUi(session);
    const fifteenActive = Boolean(session.fifteenMode);
    const currentBetSize = fifteenActive
      ? Math.max(1, session.fifteenLadderStep ?? 1) * Math.max(1, session.fifteenBetMultiplier ?? 1)
      : getBetSize(session.stepIndex + 1, progressionPreset);
    const cardThree =
      fifteenActive && recommendedForUi.length > 0
        ? fifteenModeCardNumbers(recommendedForUi, session.fifteenAnchorIndex ?? 0)
        : recommendedForUi;
    const anchorIdx = Math.min(
      Math.max(0, session.fifteenAnchorIndex ?? 0),
      Math.max(0, recommendedForUi.length - 1),
    );

    return (
      <>
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8 relative">
        {showLandscapeIntro && (
          <LandscapeIntroOverlay
            hint={t.play.landscapeHint}
            closeLabel={t.play.landscapePromptClose}
            onClose={() => setLandscapeIntroDismissed(true)}
          />
        )}
        <WinFirework active={showFirework} />
        <div className="flex items-start justify-between gap-3 mb-4 sm:mb-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Flame className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500 shrink-0" />
              <h1 translate="no" className="text-lg sm:text-2xl font-display font-bold tracking-wide truncate" data-testid="text-play-title">
                {session.strategyName}
              </h1>
              <StrategyDescriptionHint
                text={session.strategyDescription || t.strategies.infoDescription}
                noTranslate={Boolean(session.strategyDescription?.trim())}
              />
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {fifteenActive ? (
                <>
                  {t.play.fifteenLadder}: {session.fifteenLadderStep ?? 1}/10 | {t.play.fifteenMultiplier}:{" "}
                  {session.fifteenBetMultiplier ?? 1}× | {t.play.fifteenMissToDouble}:{" "}
                  {session.fifteenConsecutiveMisses ?? 0}/10
                  <br />
                  {t.play.betSize}: {currentBetSize}{" "}
                  {language === "ru"
                    ? chipsWordRu(currentBetSize) + " " + t.play.chipsPerNumber
                    : t.play.chipsPerNumber}
                </>
              ) : (
                <>
                  {t.play.step} {session.stepIndex + 1}/{progressionLength} | {t.play.betSize}: {currentBetSize}{" "}
                  {language === "ru"
                    ? chipsWordRu(currentBetSize) + " " + t.play.chipsPerNumber
                    : t.play.chipsPerNumber}
                </>
              )}
            </p>
            <div className="mt-2 rounded-md border border-border/60 bg-muted/25 px-2.5 py-2">
              <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                <span className="font-medium text-foreground/90">
                  {t.play.winsProgressLabel}: {session.winsCount ?? 0} {t.play.ofWord} {session.maxWins ?? 1}
                </span>
                <Badge variant="secondary" className="h-5 text-[10px] px-2">
                  {session.winsCount ?? 0}/{session.maxWins ?? 1}
                </Badge>
              </div>
              <Progress
                value={Math.min(100, Math.max(0, ((session.winsCount ?? 0) / Math.max(1, session.maxWins ?? 1)) * 100))}
                className="mt-2 h-1.5 bg-muted"
              />
            </div>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => stopMutation.mutate()}
            disabled={stopMutation.isPending}
            data-testid="button-stop-session"
            className="shrink-0"
          >
            <StopCircle className="mr-1.5 h-3.5 w-3.5 sm:mr-2 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">{t.play.stopSession}</span>
            <span className="sm:hidden">{t.play.stopSession}</span>
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-4 sm:mb-6">
          <Card className="casino-border-glow">
            <CardContent className="p-2.5 sm:p-4 text-center">
              <div className="flex items-center justify-center gap-1 sm:gap-2 mb-1">
                <Coins className="h-3 w-3 sm:h-4 sm:w-4 text-amber-500" />
                <p className="text-[10px] sm:text-xs text-muted-foreground font-medium tracking-wide uppercase">{t.play.chipsReceived}</p>
              </div>
              <p className={`text-lg sm:text-2xl font-display font-bold ${session.balanceChips >= 0 ? "text-green-500" : "text-red-500"}`}
                data-testid="text-balance-chips"
              >
                {session.balanceChips}
              </p>
            </CardContent>
          </Card>
          <Card className="casino-border-glow">
            <CardContent className="p-2.5 sm:p-4 text-center">
              <div className="flex items-center justify-center gap-1 sm:gap-2 mb-1">
                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
                <p className="text-[10px] sm:text-xs text-muted-foreground font-medium tracking-wide uppercase">
                  {t.play.winLimit}
                </p>
              </div>
              <p
                className="text-lg sm:text-2xl font-display font-bold text-green-500 tabular-nums"
                data-testid="text-win-limit"
              >
                {(session.winLimit ?? 0) > 0 ? session.winLimit : t.play.winLimitNone}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-4 sm:mb-6 casino-border-glow" data-testid="card-recommended-numbers">
          <CardHeader className="px-3 sm:px-6 pb-2 sm:pb-3 pt-3 sm:pt-6">
            <CardTitle className="text-sm sm:text-base flex items-center gap-2 flex-wrap" data-testid="text-recommended-title">
              <CircleDot className="h-4 w-4 text-amber-500" />
              <span className="font-display tracking-wide">{t.play.recommendedNumbers}</span>
              <Badge variant="secondary" className="ml-1">
                {fifteenActive ? cardThree.length : recommendedForUi.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {recommendedForUi.length > 0 ? (
              <>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {(fifteenActive ? cardThree : recommendedForUi).map((n, i) => (
                    <RouletteNumber key={`${i}-${n}`} num={n} size="lg" />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-3 pt-3 border-t border-border/50 text-xs sm:text-sm text-muted-foreground">
                  <span>
                    {t.play.betSize} <strong className="text-foreground">{currentBetSize}</strong>{" "}
                    {language === "ru" ? chipsWordRu(currentBetSize) + " " + t.play.betEach : t.play.betEach}
                  </span>
                  <span className="text-border">|</span>
                  <span>
                    {t.play.total}:{" "}
                    <strong className="text-foreground">
                      {currentBetSize * (fifteenActive ? 15 : recommendedForUi.length)}
                    </strong>{" "}
                    {language === "ru"
                      ? chipsWordRu(currentBetSize * (fifteenActive ? 15 : recommendedForUi.length))
                      : t.play.chips}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground font-description">
                {t.play.enterWinningNumber}
              </p>
            )}
          </CardContent>
        </Card>

        <div className="mb-4 sm:mb-6">
          <div
            role="note"
            className="hidden max-lg:portrait:flex items-start gap-2 rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 mb-3 text-[11px] sm:text-xs text-muted-foreground font-description"
            data-testid="hint-rotate-landscape"
          >
            <Smartphone className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" aria-hidden />
            <span>{t.play.landscapeHint}</span>
          </div>
          <div className="flex items-start justify-between gap-2 mb-2 sm:mb-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <h2
                className="text-base sm:text-lg font-display font-semibold tracking-wide"
                data-testid="text-enter-number-title"
              >
                {t.play.enterWinningNumber}
              </h2>
              {inputMutation.isPending && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber-500" />
              )}
            </div>
            {session.steps.length > 0 && (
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
                    data-testid="button-undo-last-step"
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
            onSelect={(num) => inputMutation.mutate(num)}
            disabled={inputMutation.isPending}
            recommendedNumbers={recommendedForUi}
            chipsPerNumber={currentBetSize}
            lastInputNumber={lastStep?.inputNumber ?? session.lastWinningNumber ?? null}
            highlightedText={t.play.highlightedRecommended}
            rouletteOutside={rouletteOutside}
            fifteenMode={fifteenActive}
            fifteenAnchorIndex={anchorIdx}
          />
        </div>

        {session.steps.length > 0 && (
          <Card>
            <CardHeader className="px-3 sm:px-6 pb-2 sm:pb-3">
              <CardTitle className="text-sm sm:text-base font-display tracking-wide flex items-center gap-2 flex-wrap" data-testid="text-history-title">
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-md p-1 -m-1 text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
                  onClick={() => clearHistoryMutation.mutate()}
                  disabled={clearHistoryMutation.isPending}
                  aria-label={t.play.clearRoundHistory}
                  title={t.play.clearRoundHistory}
                  data-testid="button-clear-round-history"
                >
                  {clearHistoryMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                </button>
                <span className="flex items-center gap-2 min-w-0">
                  {t.play.roundHistory}
                  <Badge variant="secondary" className="ml-0">{session.steps.length}</Badge>
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="space-y-1 sm:space-y-1.5 max-h-72 overflow-y-auto">
                {[...session.steps].reverse().map((step, idx) => (
                  <div
                    key={step.id}
                    className={`flex items-center justify-between gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-md ${step.isWin ? "bg-green-500/10" : "bg-muted/50"}`}
                    data-testid={`history-step-${step.id}`}
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <span className="text-[10px] sm:text-xs text-muted-foreground w-4 text-right shrink-0">#{session.steps.length - idx}</span>
                      <RouletteNumber num={step.inputNumber} size="sm" />
                      <span className="text-xs sm:text-sm text-muted-foreground truncate">
                        {fifteenActive && (step.recommendedNumbers as number[]).length === 15
                          ? `${step.betSize}×15`
                          : `${step.betSize}x${(step.recommendedNumbers as number[]).length}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      {step.isWin ? (
                        <Badge className="bg-green-700 text-white text-[10px] sm:text-xs">{t.play.win}</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px] sm:text-xs">{t.play.miss}</Badge>
                      )}
                      <span className={`text-xs sm:text-sm font-mono font-bold min-w-10 sm:min-w-12 text-right ${step.balanceAfter >= 0 ? "text-green-500" : "text-red-500"}`}>
                        {step.balanceAfter >= 0 ? "+" : ""}{step.balanceAfter}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        </div>
        {maxWinsCompleteDialog}
      </>
    );
  }

  return (
    <>
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <AlertDialog
        open={discardConfirmPurchaseId !== null}
        onOpenChange={(open) => {
          if (!open && !discardPlayablePurchaseMutation.isPending) setDiscardConfirmPurchaseId(null);
        }}
      >
        <AlertDialogContent data-testid="dialog-discard-playable-purchase">
          <AlertDialogHeader>
            <AlertDialogTitle>{t.play.discardPurchaseTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.play.discardPurchaseMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={discardPlayablePurchaseMutation.isPending}>
              {t.play.discardPurchaseCancel}
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={discardPlayablePurchaseMutation.isPending}
              data-testid="button-discard-playable-confirm"
              onClick={() => {
                if (discardConfirmPurchaseId != null) {
                  discardPlayablePurchaseMutation.mutate(discardConfirmPurchaseId);
                }
              }}
            >
              {discardPlayablePurchaseMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {t.play.discardPurchaseConfirm}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <div className="mb-6 sm:mb-8">
        <h1
          className="inline-flex items-center gap-2 text-xl sm:text-2xl font-display font-bold tracking-wide"
          data-testid="text-play-title"
        >
          <PlayCircle className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/80" aria-hidden />
          <span>{t.play.title}</span>
        </h1>
        <p className="text-sm text-muted-foreground">{t.play.subtitle}</p>
      </div>

      {purchased && purchased.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {purchased.map((p) => {
            const v = p.strategyVersion;
            const localizedDesc = pickLocalizedStrategyDescription(v, language);
            const onCooldown = p.cooldownUntil && new Date(p.cooldownUntil) > new Date();

            return (
              <Card key={p.id} className="relative hover-elevate casino-shimmer" data-testid={`card-playable-${p.id}`}>
                <button
                  type="button"
                  className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md border border-border/60 bg-background/90 text-muted-foreground shadow-xs hover:bg-destructive/10 hover:text-destructive focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  aria-label={t.play.removePlayablePurchaseAria}
                  title={t.play.removePlayablePurchaseAria}
                  disabled={
                    discardPlayablePurchaseMutation.isPending &&
                    (discardPlayablePurchaseMutation.variables === p.id ||
                      discardConfirmPurchaseId === p.id)
                  }
                  data-testid={`button-discard-playable-purchase-${p.id}`}
                  onClick={() => setDiscardConfirmPurchaseId(p.id)}
                >
                  {discardPlayablePurchaseMutation.isPending &&
                  discardPlayablePurchaseMutation.variables === p.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                </button>
                <CardContent className="p-4 sm:p-5">
                  <div className="mb-1 flex items-center gap-1.5 pr-8 sm:pr-9">
                    <h3 translate="no" className="font-serif font-semibold text-base sm:text-lg">
                      {p.strategyName}
                    </h3>
                    <StrategyDescriptionHint
                      text={localizedDesc.trim() ? localizedDesc : t.strategies.infoDescription}
                      noTranslate={Boolean(localizedDesc.trim())}
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">v{v.versionNumber}</p>
                  <div className="grid grid-cols-1 gap-2 mb-3 sm:mb-4 text-xs sm:text-sm">
                    {(() => {
                      const wins = p.lastSession?.winsCount ?? 0;
                      const maxWins = p.lastSession?.maxWins ?? v.maxWins ?? 1;
                      return (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                              <TrendingUp className="h-3 w-3 text-green-500" />
                              <span>{t.play.winsProgressLabel}</span>
                            </div>
                            <Badge variant="secondary" className="h-5 text-[10px] px-2">
                              {wins}/{maxWins}
                            </Badge>
                          </div>
                          <Progress
                            value={Math.min(100, Math.max(0, (wins / Math.max(1, maxWins)) * 100))}
                            className="mt-2 h-1.5 bg-muted"
                          />
                        </>
                      );
                    })()}
                  </div>
                  {onCooldown ? (
                    <Button variant="outline" disabled className="w-full">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      {t.play.cooldownActive}
                    </Button>
                  ) : p.lastSession?.status === "STOPPED" ? (
                    <Button
                      className="w-full"
                      onClick={() => resumeMutation.mutate(p.lastSession!.id)}
                      disabled={resumeMutation.isPending}
                      data-testid={`button-resume-${p.id}`}
                    >
                      {resumeMutation.isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <PlayCircle className="mr-2 h-4 w-4" />
                      )}
                      {t.play.resumeSession}
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={() => startMutation.mutate(p.id)}
                      disabled={startMutation.isPending}
                      data-testid={`button-start-${p.id}`}
                    >
                      {startMutation.isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <PlayCircle className="mr-2 h-4 w-4" />
                      )}
                      {t.play.startSession}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-10 sm:py-12 text-center">
            <CircleDot className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-serif font-semibold text-base sm:text-lg mb-1">{t.play.noStrategiesAvailable}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">{t.play.purchaseFirst}</p>
          </CardContent>
        </Card>
      )}
    </div>
    {maxWinsCompleteDialog}
    </>
  );
}
