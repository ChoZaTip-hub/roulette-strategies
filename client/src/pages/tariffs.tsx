import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { unitsLabelForCount } from "@/lib/ru-units-plural";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StrategyDescriptionHint from "@/components/strategy-description-hint";
import { Coins, Target, TrendingUp, CreditCard } from "lucide-react";
import { pickLocalizedStrategyDescription } from "@shared/strategyDescription";

type CatalogStrategy = {
  id: number;
  latestVersion: {
    nameSnapshot: string;
    descriptionSnapshot: string;
    descriptionTranslations?: Record<string, string> | null;
    versionNumber: number;
    priceUnitsSnapshot: number;
    recommendedCount: number;
    winLimit: number;
    maxWins: number;
  };
};

const cardMetaVersion = "text-sm sm:text-base text-muted-foreground";
const cardFieldLabel = "text-xs sm:text-sm text-muted-foreground";
const cardFieldValue = "text-sm sm:text-base font-medium";
const cardFootnote = "mt-2 text-xs sm:text-sm text-muted-foreground";
const cardIcon = "h-4 w-4 sm:h-5 sm:w-5 shrink-0";

export default function TariffsPage() {
  const { t, language } = useI18n();
  const { isAuthenticated } = useAuth();

  const { data: rows, isLoading } = useQuery<CatalogStrategy[]>({
    queryKey: ["/api/strategies/catalog"],
    refetchOnMount: "always",
  });

  const sortedRows = useMemo(() => {
    if (!rows?.length) return [];
    return [...rows].sort((a, b) => {
      const pa = a.latestVersion.priceUnitsSnapshot ?? 0;
      const pb = b.latestVersion.priceUnitsSnapshot ?? 0;
      if (pa !== pb) return pa - pb;
      return a.id - b.id;
    });
  }, [rows]);

  const buyHref = isAuthenticated ? "/strategies" : "/auth?tab=register";
  const unitsWord = (n: number) => unitsLabelForCount(n, language, t.topup.units);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1">
          <h1
            className="inline-flex items-center gap-2 text-2xl sm:text-3xl font-display font-bold tracking-tight"
            data-testid="text-tariffs-title"
          >
            <Coins className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/80" aria-hidden />
            <span className="text-white">{t.tariffsPage.title}</span>
          </h1>
          <p className="text-base sm:text-sm font-description text-muted-foreground tracking-wide mt-2 max-w-2xl">
            {t.tariffsPage.subtitle}
          </p>
          <p className="text-base sm:text-sm font-description text-muted-foreground tracking-wide mt-2 max-w-2xl">
            {t.tariffsPage.unitUsdNote}
          </p>
        </div>
        <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0 w-full sm:w-auto sm:min-w-44">
          <Button asChild className="w-full sm:w-auto" data-testid="button-tariffs-buy">
            <Link href={buyHref}>
              <CreditCard className="h-4 w-4 mr-2 shrink-0" />
              {t.tariffsPage.buyCta}
            </Link>
          </Button>
          <p className="text-[11px] sm:text-xs text-muted-foreground text-center sm:text-right leading-snug max-w-md sm:max-w-xs">
            {isAuthenticated ? t.tariffsPage.buyLoggedInHint : t.tariffsPage.payHint}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-56" />
          ))}
        </div>
      ) : sortedRows.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {sortedRows.map((s) => {
            const v = s.latestVersion;
            const localizedDesc = pickLocalizedStrategyDescription(v, language);
            return (
              <Card
                key={s.id}
                className="casino-shimmer border-border/80"
                data-testid={`card-tariff-${s.id}`}
              >
                <CardContent className="relative p-4 sm:p-5 flex flex-col h-full" data-strategy-card>
                  <div className="mb-3 sm:mb-4 min-w-0">
                    <h2
                      translate="no"
                      className="font-serif font-semibold text-base sm:text-lg leading-tight overflow-hidden [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]"
                    >
                      {v.nameSnapshot}
                    </h2>
                    <p className={`${cardMetaVersion} mt-1`}>v{v.versionNumber}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:gap-3 flex-1">
                    <div className="flex items-start gap-1.5 sm:gap-2">
                      <Coins className={`${cardIcon} text-amber-500 shrink-0 mt-0.5`} />
                      <p className="min-w-0 leading-snug">
                        <span className={cardFieldLabel}>{t.strategies.price}:</span>{" "}
                        <span className={`${cardFieldValue} casino-gold-text`}>
                          {v.priceUnitsSnapshot} {unitsWord(v.priceUnitsSnapshot)}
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

                  <div className="mt-3 w-full pt-3 border-t border-border/25">
                    <StrategyDescriptionHint
                      text={localizedDesc.trim() ? localizedDesc : t.strategies.infoDescription}
                      noTranslate={Boolean(localizedDesc.trim())}
                      size="xl"
                      centerInClosestCard
                      expandInlineOnMobile
                      triggerLabel={t.tariffsPage.descriptionTrigger}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-12">{t.tariffsPage.empty}</p>
      )}
    </div>
  );
}
