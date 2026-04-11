import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StrategyDescriptionHint from "@/components/strategy-description-hint";
import { Coins, Target, TrendingUp, CreditCard } from "lucide-react";

type CatalogStrategy = {
  id: number;
  latestVersion: {
    nameSnapshot: string;
    descriptionSnapshot: string;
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
const cardIcon = "h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0";

export default function TariffsPage() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();

  const { data: rows, isLoading } = useQuery<CatalogStrategy[]>({
    queryKey: ["/api/strategies/catalog"],
    refetchOnMount: "always",
  });

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-display font-bold tracking-wide" data-testid="text-tariffs-title">
          {t.tariffsPage.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{t.tariffsPage.subtitle}</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-56" />
          ))}
        </div>
      ) : rows && rows.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {rows.map((s) => {
            const v = s.latestVersion;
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
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Coins className={`${cardIcon} text-amber-500`} />
                      <div className="min-w-0">
                        <p className={cardFieldLabel}>{t.strategies.price}</p>
                        <p className={cardFieldValue}>
                          {v.priceUnitsSnapshot} {t.topup.units}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Target className={`${cardIcon} text-muted-foreground`} />
                      <div className="min-w-0">
                        <p className={cardFieldLabel}>{t.strategies.recNumbersCount}</p>
                        <p className={cardFieldValue}>{v.recommendedCount}</p>
                      </div>
                    </div>
                    <div className="col-span-2 flex items-center gap-1.5 sm:gap-2">
                      <TrendingUp className={`${cardIcon} text-green-500 flex-shrink-0`} />
                      <div className="min-w-0 flex-1 flex items-baseline gap-2 flex-nowrap">
                        <p className={`${cardFieldLabel} whitespace-nowrap`}>{t.strategies.maxWinsShort}</p>
                        <p className={cardFieldValue}>{v.maxWins ?? 1}</p>
                      </div>
                    </div>
                  </div>

                  <p className={cardFootnote}>
                    {t.play.recommendedChipReserve}: 980
                  </p>

                  <div className="mt-3 w-full pt-3 border-t border-border/25">
                    <StrategyDescriptionHint
                      text={v.descriptionSnapshot?.trim() || t.strategies.infoDescription}
                      noTranslate={Boolean(v.descriptionSnapshot?.trim())}
                      size="xl"
                      centerInClosestCard
                      expandInlineOnMobile
                    />
                  </div>

                  <div className="mt-4 pt-2">
                    {isAuthenticated ? (
                      <Button asChild className="w-full" variant="secondary">
                        <Link href="/strategies">{t.tariffsPage.browseToBuy}</Link>
                      </Button>
                    ) : (
                      <>
                        <Button asChild className="w-full" data-testid={`button-tariff-pay-${s.id}`}>
                          <Link href="/auth?tab=register">
                            <CreditCard className="h-4 w-4 mr-2 shrink-0" />
                            {t.tariffsPage.payButton}
                          </Link>
                        </Button>
                        <p className="text-[11px] sm:text-xs text-muted-foreground mt-2 text-center leading-snug">
                          {t.tariffsPage.payHint}
                        </p>
                      </>
                    )}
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
