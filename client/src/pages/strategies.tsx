import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useI18n } from "@/lib/i18n";
import { unitsLabelForCount } from "@/lib/ru-units-plural";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import StrategyDescriptionHint from "@/components/strategy-description-hint";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ShoppingCart, Target, TrendingUp, Loader2, Coins, ChevronRight, RotateCcw } from "lucide-react";
import type { Strategy, StrategyVersion, Wallet as WalletType } from "@shared/schema";
import { pickLocalizedStrategyDescription } from "@shared/strategyDescription";

type AvailableStrategy = Strategy & {
  latestVersion: StrategyVersion;
  isPurchased: boolean;
  isPlayedOut: boolean;
  canBuyNow: boolean;
  purchaseExpiresAt: string | null;
  chipsResult: number | null;
  playedSessionId?: number;
  playedAt?: string | null;
};

function strategyPriceUnits(s: AvailableStrategy): number {
  const raw = s.latestVersion?.priceUnitsSnapshot ?? 0;
  const n = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(n) ? n : 0;
}

type PriceSort = "asc" | "desc";

/** Бесплатные (0 юнитов) — всегда первыми; платные — по выбранному порядку цены. */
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

function formatRemainingTime(expiryIso: string | null, nowTs: number) {
  if (!expiryIso) return "";
  const expiryTs = new Date(expiryIso).getTime();
  const diffMs = expiryTs - nowTs;
  if (diffMs <= 0) return "00:00:00";
  const totalSeconds = Math.floor(diffMs / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Card body typography: larger than before; strategy title (h3) unchanged */
const cardMetaVersion = "text-sm sm:text-base text-muted-foreground";
const cardFieldLabel = "text-xs sm:text-sm text-muted-foreground";
const cardFieldValue = "text-sm sm:text-base font-medium";
const cardFootnote = "mt-2 text-xs sm:text-sm text-muted-foreground";
const cardIcon = "h-4 w-4 sm:h-5 sm:w-5 shrink-0";

export default function StrategiesPage() {
  const { toast } = useToast();
  const { t, language } = useI18n();
  const formatPlayedDate = (iso?: string | null) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat(
      language === "ru" ? "ru-RU" : language === "es" ? "es-ES" : language === "fr" ? "fr-FR" : language === "de" ? "de-DE" : language === "pt" ? "pt-PT" : language === "zh" ? "zh-CN" : language === "id" ? "id-ID" : language === "tr" ? "tr-TR" : language === "th" ? "th-TH" : language === "vi" ? "vi-VN" : language === "km" ? "km-KH" : language === "ms" ? "ms-MY" : language === "tl" ? "fil-PH" : language === "ar" ? "ar" : "en-GB",
      { day: "2-digit", month: "2-digit", year: "numeric" },
    ).format(d);
  };
  const playedOnLabelByLang: Record<string, string> = {
    en: "Played on",
    ru: "Дата",
    es: "Fecha",
    fr: "Date",
    de: "Datum",
    pt: "Data",
    zh: "日期",
    id: "Tanggal",
    tr: "Tarih",
    th: "วันที่",
    vi: "Ngày",
    km: "កាលបរិច្ឆេទ",
    ms: "Tarikh",
    tl: "Petsa",
    ar: "التاريخ",
  };
  const playedOnLabel = playedOnLabelByLang[language] ?? playedOnLabelByLang.en;

  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [priceSort, setPriceSort] = useState<PriceSort>("asc");
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { data: strategies, isLoading } = useQuery<AvailableStrategy[]>({
    queryKey: ["/api/strategies/available"],
    // Global default staleTime is Infinity — refetch when opening this page so admin pause/resume is visible without F5.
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
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/catalog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      // Preload fresh playable purchases so /play is up-to-date immediately after navigation.
      queryClient.prefetchQuery({ queryKey: ["/api/purchases/playable"] });
      setSelected(new Set());
      toast({ title: t.strategies.purchasedSuccessfully });
    },
    onError: (error: Error) => {
      toast({ title: t.strategies.purchaseFailed, description: error.message, variant: "destructive" });
    },
  });

  const clearPlayedMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/strategies/played/clear", {});
      return res.json();
    },
    onSuccess: async () => {
      // staleTime is Infinity — refetchQueries may skip the network; write fresh data into cache
      const res = await apiRequest("GET", "/api/strategies/available");
      const data = (await res.json()) as AvailableStrategy[];
      queryClient.setQueryData(["/api/strategies/available"], data);
      toast({ title: t.strategies.historyClearedToast });
    },
    onError: (error: Error) => {
      toast({ title: t.common.error, description: error.message, variant: "destructive" });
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

  // Important: API returns both "active" strategies and "played-out" entries.
  // Both can share the same `strategyId`, so we must sum only the active one per selected id.
  const totalCost = Array.from(selected).reduce((sum, strategyId) => {
    const entry = strategies?.find((s) => s.id === strategyId && !s.isPlayedOut) ?? null;
    const raw = entry?.latestVersion?.priceUnitsSnapshot ?? 0;
    const n = typeof raw === "number" ? raw : Number(raw);
    return sum + (Number.isFinite(n) ? n : 0);
  }, 0);

  const unitsWord = (n: number, fallback: string) => unitsLabelForCount(n, language, fallback);

  const handlePurchase = () => {
    if (selected.size === 0) return;
    purchaseMutation.mutate(Array.from(selected));
  };

  const renderUnitsBadge = () => (
    <Badge variant="secondary" className="text-xs sm:text-sm px-2 sm:px-3 py-1 shrink-0">
      <Coins className="h-3 w-3 mr-1 text-amber-500" />
      {wallet?.balanceUnits ?? 0} {unitsWord(wallet?.balanceUnits ?? 0, t.topup.units)}
    </Badge>
  );

  /** Чуть ниже по высоте, чем `size="sm"` по умолчанию; иконка чуть компактнее. */
  const goPlayButtonClassName =
    "gap-0.5 shrink-0 font-semibold !min-h-7 h-7 py-0.5 px-2.5 text-[11px] sm:text-xs [&_svg]:size-3";

  const goPlayDesktopRef = useRef<HTMLSpanElement>(null);
  const goPlayMobileRef = useRef<HTMLSpanElement>(null);
  const [showFloatingGoPlay, setShowFloatingGoPlay] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    let observer: IntersectionObserver | null = null;
    let raf = 0;
    let scrollEl: Element | null = null;

    const getScrollRoot = (): HTMLElement | null => {
      const main = document.querySelector("main.app-scroll");
      if (!(main instanceof HTMLElement)) return null;
      const { overflowY } = window.getComputedStyle(main);
      return overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay" ? main : null;
    };

    const getMobileHeaderInset = () => {
      const header = document.querySelector("[data-testid=mobile-header]");
      return header instanceof HTMLElement ? header.getBoundingClientRect().height : 72;
    };

    const updateFromRect = () => {
      const target = mq.matches ? goPlayDesktopRef.current : goPlayMobileRef.current;
      if (!target) {
        setShowFloatingGoPlay(false);
        return;
      }
      const rect = target.getBoundingClientRect();
      if (!mq.matches) {
        setShowFloatingGoPlay(rect.bottom < getMobileHeaderInset() + 4);
        return;
      }
      const root = getScrollRoot();
      if (root) {
        const rootRect = root.getBoundingClientRect();
        setShowFloatingGoPlay(rect.bottom < rootRect.top + 4 || rect.top > rootRect.bottom);
      } else {
        setShowFloatingGoPlay(rect.bottom < 0);
      }
    };

    const scheduleUpdate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateFromRect);
    };

    const teardownScroll = () => {
      window.removeEventListener("scroll", scheduleUpdate);
      scrollEl?.removeEventListener("scroll", scheduleUpdate);
      scrollEl = null;
      cancelAnimationFrame(raf);
    };

    const setupScroll = () => {
      teardownScroll();
      scheduleUpdate();
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      const root = getScrollRoot();
      if (root) {
        root.addEventListener("scroll", scheduleUpdate, { passive: true });
        scrollEl = root;
      }
    };

    const teardownObserver = () => {
      observer?.disconnect();
      observer = null;
    };

    const observe = () => {
      teardownObserver();
      teardownScroll();

      const target = mq.matches ? goPlayDesktopRef.current : goPlayMobileRef.current;
      if (!target) {
        setShowFloatingGoPlay(false);
        return;
      }

      // Mobile: avoid IntersectionObserver (Safari quirks / disabled flag / env in rootMargin).
      if (!mq.matches) {
        setupScroll();
        return;
      }

      const root = getScrollRoot();
      if (root && typeof IntersectionObserver === "function") {
        try {
          observer = new IntersectionObserver(
            ([entry]) => setShowFloatingGoPlay(!entry.isIntersecting),
            { root, threshold: 0 },
          );
          observer.observe(target);
          return;
        } catch {
          /* fall through to scroll listeners */
        }
      }

      setupScroll();
    };

    observe();
    mq.addEventListener("change", observe);
    window.addEventListener("resize", observe);
    return () => {
      mq.removeEventListener("change", observe);
      window.removeEventListener("resize", observe);
      teardownObserver();
      teardownScroll();
    };
  }, [isLoading]);

  const renderGoPlayButton = (testId: string) => (
    <Link href="/play">
      <Button size="sm" className={goPlayButtonClassName} data-testid={testId}>
        {t.strategies.goToPlay}
        <ChevronRight className="shrink-0" />
      </Button>
    </Link>
  );

  /**
   * Cormorant Garamond (font-classic) по умолчанию даёт oldstyle-цифры — визуально мельче букв.
   * Одним свойством: lining-nums + tabular-nums (два класса Tailwind конфликтуют по font-variant-numeric).
   */
  const purchaseButtonClassName = "[font-variant-numeric:lining-nums_tabular-nums]";

  const purchaseLabelDesktop = `${t.strategies.buy} ${selected.size} ${t.strategies.forUnits} ${totalCost} ${unitsWord(totalCost, t.dashboard.units)}`;
  const purchaseLabelMobile = `${t.strategies.buy} (${totalCost})`;

  const purchaseButton = (
    <Button
      onClick={handlePurchase}
      disabled={purchaseMutation.isPending}
      size="sm"
      className={purchaseButtonClassName}
      data-testid="button-purchase"
    >
      {purchaseMutation.isPending ? (
        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
      ) : (
        <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
      )}
      <span className="hidden sm:inline">{purchaseLabelDesktop}</span>
      <span className="sm:hidden">{purchaseLabelMobile}</span>
    </Button>
  );

  const showMobilePurchaseBar = selected.size > 0;

  const purchasableStrategiesSorted = useMemo(() => {
    if (!strategies?.length) return [];
    return sortStrategiesForDisplay(
      strategies.filter((s) => !s.isPlayedOut || (s.isPlayedOut && s.canBuyNow)),
      priceSort,
    );
  }, [strategies, priceSort]);

  return (
    <div
      className={`max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8 ${showMobilePurchaseBar ? "pb-24 lg:pb-8" : ""}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-4 mb-3 lg:mb-4">
        <div>
          <h1
            className="inline-flex items-center gap-2 text-xl sm:text-2xl font-display font-bold tracking-wide"
            data-testid="text-strategies-title"
          >
            <Target className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/80" aria-hidden />
            <span>{t.strategies.title}</span>
          </h1>
          <p className="text-sm text-muted-foreground">{t.strategies.subtitle}</p>
        </div>
        <div className="hidden lg:flex flex-wrap items-center gap-2 lg:gap-3 justify-end">
          <span ref={goPlayDesktopRef} className="order-first inline-flex">
            {renderGoPlayButton("button-strategies-go-play")}
          </span>
          {renderUnitsBadge()}
          {selected.size > 0 ? purchaseButton : null}
        </div>
      </div>

      <div className="flex justify-between items-center gap-2 mb-4 lg:hidden">
        {renderUnitsBadge()}
        <span ref={goPlayMobileRef} className="inline-flex">
          {renderGoPlayButton("button-strategies-go-play-mobile")}
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : strategies && strategies.length > 0 ? (
        <>
          <div className="mt-1 mb-3 flex items-center justify-start gap-2 sm:mt-2 sm:mb-4 sm:gap-3 lg:mt-3">
            <Label htmlFor="strategies-price-sort" className="shrink-0 text-xs font-medium sm:text-sm">
              {t.strategies.priceSortLabel}
            </Label>
            <div className="w-[10rem] shrink-0 sm:w-[10.5rem]">
              <Select value={priceSort} onValueChange={(v) => setPriceSort(v as PriceSort)}>
                <SelectTrigger
                  id="strategies-price-sort"
                  className="h-8 min-h-8 w-full px-2 text-xs font-description font-normal normal-case tracking-wide data-placeholder:font-description sm:h-9 sm:min-h-9 sm:px-3 sm:text-sm"
                  data-testid="select-strategies-price-sort"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end" position="popper" className="z-[100] font-description">
                  <SelectItem
                    value="asc"
                    className="font-description text-xs font-normal normal-case tracking-normal sm:text-sm"
                  >
                    {t.strategies.priceSortLowToHigh}
                  </SelectItem>
                  <SelectItem
                    value="desc"
                    className="font-description text-xs font-normal normal-case tracking-normal sm:text-sm"
                  >
                    {t.strategies.priceSortHighToLow}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {purchasableStrategiesSorted.map((s) => {
            const v = s.latestVersion;
            const localizedDesc = pickLocalizedStrategyDescription(v, language);
            const isFreeStrategy = strategyPriceUnits(s) === 0;
            return (
              <Card
                key={s.id}
                className={cn(
                  "hover-elevate cursor-pointer transition-colors casino-shimmer",
                  selected.has(s.id) && "ring-2 ring-primary",
                  !s.canBuyNow && "cursor-not-allowed opacity-90",
                  isFreeStrategy && "border-[#cea82b]/85 dark:border-[#cea82b]/70",
                )}
                onClick={() => s.canBuyNow && toggleSelect(s.id)}
                data-testid={`card-strategy-${s.id}`}
              >
                <CardContent className="relative p-4 sm:p-5" data-strategy-card>
                  <div className="relative mb-3 sm:mb-4">
                    <div className="min-w-0 w-full pr-28 sm:pr-32">
                      <h3
                        translate="no"
                        className="font-serif font-semibold text-base sm:text-lg leading-tight overflow-hidden [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]"
                      >
                        {v.nameSnapshot}
                      </h3>
                      <p className={`${cardMetaVersion} mt-1`}>v{v.versionNumber}</p>
                    </div>
                    <div className="absolute right-0 top-0 flex flex-col items-end gap-1 pl-3 text-right">
                      {s.canBuyNow ? (
                        <Badge className="bg-green-600 text-white">{t.strategies.strategyActive}</Badge>
                      ) : s.isPurchased ? (
                        <Badge className="bg-amber-600 text-white">{t.strategies.owned}</Badge>
                      ) : s.purchaseExpiresAt ? (
                        <Badge variant="secondary" className="bg-muted text-foreground">
                          {t.strategies.inactive}
                        </Badge>
                      ) : null}
                      {s.purchaseExpiresAt && !s.canBuyNow && (
                        <span className="text-xs sm:text-sm text-amber-300/90">
                          {t.strategies.availableUntilBuy}: {formatRemainingTime(s.purchaseExpiresAt, nowTs)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    <div className="flex items-start gap-1.5 sm:gap-2">
                      <Coins className={`${cardIcon} text-amber-500 shrink-0 mt-0.5`} />
                      <p className="min-w-0 leading-snug">
                        <span className={cardFieldLabel}>{t.strategies.price}:</span>{" "}
                        <span className={`${cardFieldValue} casino-gold-text`}>
                          {v.priceUnitsSnapshot} {unitsWord(v.priceUnitsSnapshot, t.topup.units)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-start gap-1.5 sm:gap-2">
                      <Target className={`${cardIcon} text-muted-foreground shrink-0 mt-0.5`} />
                      <p className="min-w-0 leading-snug">
                        <span className={cardFieldLabel}>{t.strategies.recNumbersCount}:</span>{" "}
                        <span className={cardFieldValue}>{v.recommendedCount}</span>
                      </p>
                    </div>
                    <div className="col-span-2 flex items-start gap-1.5 sm:gap-2">
                      <TrendingUp className={`${cardIcon} text-green-500 shrink-0 mt-0.5`} />
                      <p className="min-w-0 flex-1 leading-snug">
                        <span className={`${cardFieldLabel} whitespace-nowrap`}>{t.strategies.maxWinsShort}:</span>{" "}
                        <span className={cardFieldValue}>{v.maxWins ?? 1}</span>
                      </p>
                    </div>
                  </div>
                  <p className={cardFootnote}>
                    {t.play.recommendedChipReserve}: 980
                  </p>
                  <div className="mt-3 w-full pt-3 border-t border-border/25 sm:border-t-0 sm:pt-0 sm:mt-2">
                    <StrategyDescriptionHint
                      text={localizedDesc.trim() ? localizedDesc : t.strategies.infoDescription}
                      noTranslate={Boolean(localizedDesc.trim())}
                      size="xl"
                      centerInClosestCard
                      expandInlineOnMobile
                    />
                  </div>
                </CardContent>
              </Card>
            );
            })}
          </div>

          {strategies.some((s) => s.isPlayedOut) && (
            <>
              <div
                className="relative my-8 sm:my-10 flex items-center justify-center px-2"
                role="separator"
                aria-hidden
              >
                <div className="h-0.5 w-full bg-linear-to-r from-transparent via-amber-400/35 to-transparent rounded-full" />
              </div>
              <div>
                <div className="mb-3 sm:mb-4 flex items-center justify-between gap-2">
                  <h2 className="text-lg sm:text-xl font-display font-normal text-amber-200/85 tracking-wide">
                    {t.strategies.playedStrategiesTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => clearPlayedMutation.mutate()}
                    disabled={clearPlayedMutation.isPending}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-amber-500/30 text-amber-300/90 hover:text-amber-200 hover:border-amber-400/50 hover:bg-amber-500/10 transition-colors disabled:opacity-50"
                    aria-label={t.strategies.clearPlayedHistoryLabel}
                    title={t.strategies.clearPlayedHistoryLabel}
                    data-testid="button-clear-played-history"
                  >
                    {clearPlayedMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RotateCcw className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {strategies
                    // For "played-out strategies" we keep only entries that already have "playedAt"
                    // (persistent played sessions list). Cooldown countdown lives on purchased cards above.
                    .filter((s) => s.isPlayedOut && !!s.playedAt)
                    .sort((a, b) => {
                      const at = a.playedAt ? new Date(a.playedAt).getTime() : 0;
                      const bt = b.playedAt ? new Date(b.playedAt).getTime() : 0;
                      return bt - at;
                    })
            .map((s) => {
            const v = s.latestVersion;
            const localizedDesc = pickLocalizedStrategyDescription(v, language);
            return (
              <Card
                        key={`played-${s.playedSessionId ?? s.id}-${v.id}`}
                        className="transition-colors casino-shimmer opacity-90"
                        data-testid={`card-played-strategy-${s.id}`}
                      >
                        <CardContent className="relative p-4 sm:p-5" data-strategy-card>
                        <div className="relative mb-3 sm:mb-4">
                            <div className="min-w-0 w-full pr-28 sm:pr-32">
                              <h3
                                translate="no"
                                className="font-serif font-semibold text-base sm:text-lg leading-tight overflow-hidden [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]"
                              >
                                {v.nameSnapshot}
                              </h3>
                              <p className={`${cardMetaVersion} mt-1`}>v{v.versionNumber}</p>
                            </div>
                            <div className="absolute right-0 top-0 flex flex-col items-end gap-1 pl-3 text-right">
                              <Badge variant="secondary" className="bg-muted text-foreground">
                                {t.strategies.inactive}
                              </Badge>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            <div className="flex items-start gap-1.5 sm:gap-2">
                              <Coins className={`${cardIcon} text-amber-500 shrink-0 mt-0.5`} />
                              <p className="min-w-0 leading-snug">
                                <span className={cardFieldLabel}>{t.strategies.price}:</span>{" "}
                                <span className={`${cardFieldValue} casino-gold-text`}>
                                  {v.priceUnitsSnapshot} {unitsWord(v.priceUnitsSnapshot, t.topup.units)}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-start gap-1.5 sm:gap-2">
                              <Target className={`${cardIcon} text-muted-foreground shrink-0 mt-0.5`} />
                              <p className="min-w-0 leading-snug">
                                <span className={cardFieldLabel}>{t.strategies.recNumbersCount}:</span>{" "}
                                <span className={cardFieldValue}>{v.recommendedCount}</span>
                              </p>
                            </div>
                            <div className="col-span-2 flex items-start gap-1.5 sm:gap-2">
                              <TrendingUp className={`${cardIcon} text-green-500 shrink-0 mt-0.5`} />
                              <p className="min-w-0 flex-1 leading-snug">
                                <span className={`${cardFieldLabel} whitespace-nowrap`}>{t.strategies.maxWinsShort}:</span>{" "}
                                <span className={cardFieldValue}>{v.maxWins ?? 1}</span>
                              </p>
                            </div>
                          </div>
                          <p className={cardFootnote}>
                            {t.strategies.chipsWonShort}:{" "}
                            <span className={(s.chipsResult ?? 0) >= 0 ? "text-green-500 font-medium" : "text-red-500 font-medium"}>
                              {(s.chipsResult ?? 0) >= 0 ? "+" : ""}{s.chipsResult ?? 0}
                            </span>
                          </p>
                          {formatPlayedDate(s.playedAt) ? (
                            <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground/90">
                              {playedOnLabel}: {formatPlayedDate(s.playedAt)}
                            </p>
                          ) : null}
                          <div className="mt-3 w-full pt-3 border-t border-border/25 sm:border-t-0 sm:pt-0 sm:mt-2">
                            <StrategyDescriptionHint
                              text={localizedDesc.trim() ? localizedDesc : t.strategies.infoDescription}
                              noTranslate={Boolean(localizedDesc.trim())}
                              size="xl"
                              centerInClosestCard
                              expandInlineOnMobile
                            />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="py-10 sm:py-12 text-center">
            <Target className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-serif font-semibold text-base sm:text-lg mb-1">{t.strategies.noStrategiesAvailable}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">{t.strategies.checkBackLater}</p>
          </CardContent>
        </Card>
      )}

      {showFloatingGoPlay ? (
        <div
          className={cn(
            "fixed z-40 pointer-events-none",
            "top-[calc(env(safe-area-inset-top,0px)+4.75rem)] right-3 sm:right-4",
            "lg:top-[4.25rem] lg:right-6",
          )}
        >
          <div className="pointer-events-auto max-lg:shadow-md max-lg:shadow-black/25 max-lg:rounded-md">
            {renderGoPlayButton("button-strategies-go-play-floating")}
          </div>
        </div>
      ) : null}

      {showMobilePurchaseBar ? (
        <div
          className="fixed inset-x-0 bottom-0 z-50 lg:hidden pointer-events-none px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 bg-linear-to-t from-background via-background/95 to-transparent"
          aria-live="polite"
        >
          <div className="max-w-5xl mx-auto pointer-events-auto">
            <Button
              onClick={handlePurchase}
              disabled={purchaseMutation.isPending}
              size="lg"
              className={`w-full shadow-lg shadow-black/40 rounded-xl ${purchaseButtonClassName}`}
              data-testid="button-purchase-floating"
            >
              {purchaseMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="mr-2 h-4 w-4" />
              )}
              <span className="hidden sm:inline">{purchaseLabelDesktop}</span>
              <span className="sm:hidden">{purchaseLabelMobile}</span>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
