import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CtaRouletteTableBackdropFitted } from "@/components/cta-roulette-table-backdrop";
import { HowItWorksTableDemo } from "@/components/how-it-works-table-demo";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  Target, Shield, TrendingUp, Zap, ChevronRight,
  Crown, Gem, Lock, BarChart3, Star, Sparkles, Trophy, Layers, CircleDot, Users,
} from "lucide-react";

/** Decorative hero roulette: WebP для LCP (~70 kB), PNG как запасной вариант. */
function HeroRouletteArt({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <picture>
      <source type="image/webp" srcSet="/hero-roulette-wheel.webp" />
      <img
        src="/hero-roulette-wheel.png"
        alt=""
        role="presentation"
        width={1024}
        height={1024}
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className={`w-full h-full object-contain select-none pointer-events-none rounded-full ${className}`}
        style={style}
      />
    </picture>
  );
}

function GoldDivider() {
  return <div className="casino-divider w-full max-w-md mx-auto my-2" />;
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  testId,
}: {
  icon: typeof Target;
  title: string;
  description: string;
  testId: string;
}) {
  return (
    <div className="home-stat-glass rounded-2xl overflow-hidden" data-testid={testId}>
      <div className="p-5 sm:p-8 text-center">
        <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-5">
          <Icon className="h-5 w-5 sm:h-7 sm:w-7 text-amber-500" />
        </div>
        <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{title}</h3>
        <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function StatItem({
  value,
  label,
  icon: Icon,
  testId,
}: {
  value: string;
  label: string;
  icon: typeof Target;
  testId: string;
}) {
  return (
    <div className="text-center px-1 sm:px-4" data-testid={testId}>
        <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-5">
        <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
        </div>
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
        <span className="text-2xl sm:text-3xl font-display font-bold casino-gold-text">{value}</span>
      </div>
      <p className="text-base sm:text-sm font-description text-muted-foreground tracking-wide">{label}</p>
    </div>
  );
}

export default function Home() {
  const { isAuthenticated } = useAuth();
  const { t, language } = useI18n();
  const heroHeadlineByLang: Record<string, { line1: string; line2: string }> = {
    en: {
      line1: "Real-time recommendations.",
      line2: "Strategies for professionals.",
    },
    ru: {
      line1: "Рекомендации в реальном времени.",
      line2: "Стратегии для профессионалов.",
    },
    es: {
      line1: "Recomendaciones en tiempo real.",
      line2: "Estrategias para profesionales.",
    },
    fr: {
      line1: "Recommandations en temps réel.",
      line2: "Stratégies pour professionnels.",
    },
    de: {
      line1: "Echtzeit-Empfehlungen.",
      line2: "Strategien für Profis.",
    },
    pt: {
      line1: "Recomendações em tempo real.",
      line2: "Estratégias para profissionais.",
    },
    zh: {
      line1: "实时推荐。",
      line2: "面向专业玩家的策略。",
    },
    id: {
      line1: "Rekomendasi real-time.",
      line2: "Strategi untuk profesional.",
    },
    tr: {
      line1: "Gerçek zamanlı öneriler.",
      line2: "Profesyoneller için stratejiler.",
    },
  };
  const heroHeadline = heroHeadlineByLang[language] ?? heroHeadlineByLang.en;
  const profitLabelByLang: Record<string, string> = {
    en: "Profit",
    ru: "Прибыль",
    es: "Ganancia",
    fr: "Profit",
    de: "Gewinn",
    pt: "Lucro",
    zh: "盈利",
    id: "Keuntungan",
    tr: "Kâr",
  };
  const usersLabelByLang: Record<string, string> = {
    en: "Users",
    ru: "Пользователей",
    es: "Usuarios",
    fr: "Utilisateurs",
    de: "Nutzer",
    pt: "Usuários",
    zh: "用户",
    id: "Pengguna",
    tr: "Kullanıcı",
  };
  const profitLabel = profitLabelByLang[language] ?? profitLabelByLang.en;
  const usersLabel = usersLabelByLang[language] ?? usersLabelByLang.en;

  /**
   * Defer heavy CTA roulette DOM (hundreds of nodes + ResizeObserver) until idle.
   * Gradients still show immediately — avoids jank on first paint / scroll.
   */
  const [ctaDecorReady, setCtaDecorReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const run = () => {
      if (!cancelled) setCtaDecorReady(true);
    };
    if (typeof requestIdleCallback === "undefined") {
      const t = window.setTimeout(run, 280);
      return () => {
        cancelled = true;
        clearTimeout(t);
      };
    }
    const idleId = requestIdleCallback(run, { timeout: 1200 });
    return () => {
      cancelled = true;
      cancelIdleCallback(idleId);
    };
  }, []);

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden pt-10 sm:pt-16 md:pt-20 lg:pt-24 pb-8 sm:pb-10 md:pb-12 lg:pb-16 min-h-88 sm:min-h-120 md:min-h-152 lg:min-h-[min(52rem,92vh)] mobile-portrait:flex mobile-portrait:min-h-[min(92dvh,40rem)] mobile-portrait:flex-col mobile-portrait:pt-7 mobile-portrait:pb-10 mobile-portrait:sm:min-h-[min(90dvh,42rem)]">
        <div className="absolute inset-0 z-0 casino-hero-gradient" />

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-amber-500/20 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-linear-to-r from-transparent via-amber-500/20 to-transparent" />
        </div>

        <div className="absolute top-1/2 right-0 translate-x-[30%] sm:translate-x-[20%] -translate-y-1/2 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] md:w-[600px] md:h-[600px] lg:w-[700px] lg:h-[700px] opacity-[0.12] pointer-events-none mobile-portrait:hidden">
          <HeroRouletteArt className="animate-spin-slow" />
        </div>

        <div className="absolute top-1/2 left-0 -translate-x-[60%] -translate-y-1/2 w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] md:w-[400px] md:h-[400px] opacity-[0.06] pointer-events-none mobile-portrait:hidden">
          <HeroRouletteArt className="animate-spin-slow" style={{ animationDirection: "reverse", animationDuration: "30s" }} />
        </div>

        <div className="absolute top-10 left-[10%] w-2 h-2 rounded-full bg-amber-500/30 animate-pulse-glow mobile-portrait:top-16 mobile-portrait:left-1/2 mobile-portrait:-translate-x-1/2" />
        <div className="absolute top-20 right-[15%] w-1.5 h-1.5 rounded-full bg-red-500/30 animate-pulse-glow mobile-portrait:top-24 mobile-portrait:right-auto mobile-portrait:left-[62%]" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-20 left-[20%] w-1 h-1 rounded-full bg-amber-400/40 animate-pulse-glow mobile-portrait:bottom-28 mobile-portrait:left-1/2 mobile-portrait:-translate-x-1/2" style={{ animationDelay: "2s" }} />

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 sm:px-6 mobile-portrait:justify-center mobile-portrait:px-4">
          <div className="max-w-3xl mobile-portrait:mx-auto mobile-portrait:flex mobile-portrait:max-w-[min(100%,24rem)] mobile-portrait:flex-col mobile-portrait:items-center mobile-portrait:text-center">
            <div
              className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/5 px-3 py-1.5 text-xs font-display font-bold tracking-[0.12em] text-amber-400/90 uppercase sm:mb-6 sm:px-4 sm:text-sm sm:tracking-[0.18em] mobile-portrait:mb-3 mobile-portrait:max-w-[95vw] mobile-portrait:justify-center"
              data-testid="badge-premium"
            >
              <Crown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="text-balance">{t.home.premiumPlatform}</span>
            </div>

            <div
              className="pointer-events-none relative mb-3 hidden h-[min(42vw,11.5rem)] w-[min(42vw,11.5rem)] shrink-0 opacity-[0.32] mobile-portrait:block"
              aria-hidden
            >
              <HeroRouletteArt className="animate-spin-slow" />
            </div>

            <h1
              className="mb-3 text-3xl font-display font-bold tracking-tight text-white leading-[1.12] sm:mb-4 sm:text-5xl md:text-6xl lg:text-7xl mobile-portrait:px-1 mobile-portrait:text-[1.65rem] mobile-portrait:leading-[1.18] mobile-portrait:sm:text-[1.85rem]"
              data-testid="heading-hero"
            >
              <span className="text-balance">{heroHeadline.line1}</span>
              <br />
              <span className="casino-gold-text text-balance">{heroHeadline.line2}</span>
            </h1>

            <div className="casino-divider my-4 max-w-[150px] sm:my-6 sm:max-w-[200px] mobile-portrait:mx-auto mobile-portrait:my-3" />

            <p
              className="mb-6 max-w-xl font-description text-sm leading-relaxed font-light text-gray-400 sm:mb-10 sm:text-lg md:text-xl mobile-portrait:mb-5 mobile-portrait:max-w-[22rem] mobile-portrait:text-sm mobile-portrait:leading-relaxed"
              data-testid="text-hero-description"
            >
              {t.home.heroDescription}
            </p>

            <div className="flex flex-wrap gap-3 sm:gap-4 mobile-portrait:w-full mobile-portrait:max-w-[19rem] mobile-portrait:flex-col mobile-portrait:items-stretch mobile-portrait:gap-3 mobile-portrait:[&_a]:block mobile-portrait:[&_a]:w-full mobile-portrait:[&_button]:w-full">
              {isAuthenticated ? (
                <Link href="/strategies">
                  <Button size="lg" data-testid="link-get-started">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {t.home.viewStrategies}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/auth?tab=register">
                    <Button size="lg" className="text-sm font-semibold" data-testid="link-get-started">
                      {t.home.getStarted}
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/auth">
                    <Button
                      size="lg"
                      variant="outline"
                      className="text-sm font-semibold border border-amber-400 text-amber-200 hover:text-amber-100 hover:border-amber-300 hover:bg-amber-500/10"
                      data-testid="link-login"
                    >
                      {t.home.signIn}
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Единый фон с размытыми блобами до конца контента */}
      <div className="relative bg-background home-scroll-pane">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="absolute top-12 left-[2%] h-72 w-72 rounded-full bg-amber-500/15 blur-[56px]" />
          <div className="absolute top-[8%] right-[5%] h-56 w-56 rounded-full bg-amber-500/12 blur-[52px]" />
          <div className="absolute top-1/3 -right-12 h-64 w-64 -translate-y-1/2 rounded-full bg-red-500/16 blur-[56px]" />
          <div className="absolute top-[42%] left-[12%] h-48 w-64 rounded-full bg-slate-900/25 blur-[48px]" />
          <div className="absolute top-[58%] right-[18%] h-52 w-52 rounded-full bg-amber-300/14 blur-[52px]" />
          <div className="absolute bottom-[28%] left-[35%] h-56 w-80 -translate-x-1/2 rounded-full bg-amber-300/14 blur-[52px]" />
          <div className="absolute -bottom-24 left-[40%] h-56 w-80 -translate-x-1/2 rounded-full bg-red-500/10 blur-[48px]" />
          <div className="absolute bottom-[12%] left-[8%] h-40 w-40 rounded-full bg-slate-900/35 blur-[48px]" />
          <div className="absolute bottom-0 right-[10%] h-44 w-56 rounded-full bg-amber-400/16 blur-[56px]" />
        </div>

      <section className="relative z-10 pt-6 sm:pt-8 md:pt-10 pb-2 sm:pb-3 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="home-stat-glass rounded-2xl p-3 sm:p-6 overflow-visible">
              <StatItem value="5" label={t.home.numbersCovered} icon={CircleDot} testId="stat-numbers" />
            </div>
            <div className="home-stat-glass rounded-2xl p-3 sm:p-6 overflow-visible">
              <StatItem value="25" label={t.home.progressionSteps} icon={Layers} testId="stat-steps" />
            </div>
            <div className="home-stat-glass rounded-2xl p-3 sm:p-6 overflow-visible">
              <StatItem value="36x" label={profitLabel} icon={Trophy} testId="stat-profit" />
            </div>
            <div className="home-stat-glass rounded-2xl p-3 sm:p-6 overflow-visible">
              <StatItem value="1000+" label={usersLabel} icon={Users} testId="stat-users" />
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 py-6 sm:py-10 md:py-14 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-6 sm:mb-10">
            <div className="inline-flex items-center gap-2 text-amber-500/80 text-lg sm:text-xl md:text-2xl font-display font-bold tracking-tight mb-3 sm:mb-4">
              <Gem className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span>{t.home.howItWorks}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold tracking-tight mb-3 sm:mb-4" data-testid="heading-how-it-works">
              {t.home.threeStepsTitle1}
              <span className="casino-gold-text-subtle ml-2">{t.home.threeStepsTitle2}</span>
            </h2>
            <GoldDivider />
            <p className="text-muted-foreground font-description max-w-lg md:max-w-2xl mx-auto mt-3 sm:mt-4 text-base sm:text-sm md:text-base leading-relaxed">
              {t.home.howItWorksDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <FeatureCard
              icon={Target}
              title={t.home.chooseStrategy}
              description={t.home.chooseStrategyDesc}
              testId="card-choose-strategy"
            />
            <FeatureCard
              icon={Zap}
              title={t.home.enterNumbers}
              description={t.home.enterNumbersDesc}
              testId="card-enter-numbers"
            />
            <FeatureCard
              icon={BarChart3}
              title={t.home.trackResults}
              description={t.home.trackResultsDesc}
              testId="card-track-results"
            />
          </div>

          <div className="mt-8 sm:mt-10 space-y-3">
            <div className="rounded-xl border border-border/40 bg-card/30 shadow-xs overflow-hidden py-4 sm:py-6">
              <HowItWorksTableDemo />
            </div>
            <p className="text-xs text-muted-foreground text-center font-description px-3 sm:px-4">
              {t.home.howItWorksIllustrationCaption}
            </p>
          </div>
        </div>
      </section>

      <section className="relative z-10 py-6 sm:py-10 md:py-12 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-6 sm:mb-10">
            <div className="inline-flex items-center gap-2 text-amber-500/80 text-lg sm:text-xl md:text-2xl font-display font-bold tracking-tight mb-3 sm:mb-4">
              <Star className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span>{t.home.whyChooseUs}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold tracking-tight mb-3 sm:mb-4" data-testid="heading-why-choose">
              {t.home.builtForTitle1}
              <span className="casino-gold-text-subtle ml-2">{t.home.builtForTitle2}</span>
            </h2>
            <GoldDivider />
            <p className="text-muted-foreground font-description max-w-lg md:max-w-2xl mx-auto mt-3 sm:mt-4 text-base sm:text-sm md:text-base leading-relaxed">
              {t.home.builtForLead}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
            <div className="home-stat-glass rounded-2xl overflow-hidden" data-testid="card-versioned-strategies">
              <div className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-red-600/10 border border-red-600/20 flex items-center justify-center shrink-0">
                  <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.versionedStrategies}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.versionedStrategiesDesc}</p>
                </div>
              </div>
            </div>

            <div className="home-stat-glass rounded-2xl overflow-hidden" data-testid="card-smart-progression">
              <div className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.smartProgression}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.smartProgressionDesc}</p>
                </div>
              </div>
            </div>

            <div className="home-stat-glass rounded-2xl overflow-hidden" data-testid="card-cooldown-protection">
              <div className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-green-600/10 border border-green-600/20 flex items-center justify-center shrink-0">
                  <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.cooldownProtection}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.cooldownProtectionDesc}</p>
                </div>
              </div>
            </div>

            <div className="home-stat-glass rounded-2xl overflow-hidden" data-testid="card-unit-economy">
              <div className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-purple-600/10 border border-purple-600/20 flex items-center justify-center shrink-0">
                  <Gem className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.unitBasedEconomy}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.unitBasedEconomyDesc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 py-6 sm:py-10 md:py-12 px-3 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <Card className="casino-border-glow overflow-hidden relative">
            <div
              className="absolute inset-0 rounded-md overflow-hidden pointer-events-none"
              aria-hidden
            >
              <div className="absolute inset-0 box-border flex p-3 sm:p-4 md:p-5">
                {ctaDecorReady ? (
                  <CtaRouletteTableBackdropFitted className="min-h-0 min-w-0 flex-1 opacity-[0.48] sm:opacity-[0.52] filter-[brightness(0.68)_saturate(0.96)]" />
                ) : null}
              </div>
              <div className="absolute inset-0 bg-linear-to-b from-background/62 via-background/48 to-background/62" />
              <div className="absolute inset-0 rounded-md casino-hero-gradient opacity-[0.22]" />
            </div>
            <CardContent className="p-6 sm:p-12 text-center relative z-10">
              <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-amber-500/70 mx-auto mb-3 sm:mb-4" />
              <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-bold tracking-tight mb-3" data-testid="heading-cta">
                {t.home.readyToElevate}
              </h2>
              <GoldDivider />
              <p className="text-muted-foreground font-description max-w-md mx-auto mt-3 sm:mt-4 mb-6 sm:mb-8 text-sm sm:text-base leading-relaxed tracking-wide">
                {t.home.ctaDescription}
              </p>
              <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                {isAuthenticated ? (
                  <Link href="/play">
                    <Button size="lg" data-testid="link-cta-play">
                      <Sparkles className="mr-2 h-4 w-4" />
                      {t.home.startPlaying}
                    </Button>
                  </Link>
                ) : (
                  <Link href="/auth?tab=register">
                    <Button size="lg" className="text-sm font-semibold" data-testid="link-cta-register">
                      {t.home.createFreeAccount}
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

        {/* Плавный сход к подвалу (hero ↔ контент без градиента, как сейчас) */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-[5] h-28 sm:h-36 md:h-44 bg-linear-to-b from-transparent via-background/30 to-background"
          aria-hidden
        />
      </div>

      {/* Global footer is rendered from App layout */}
    </div>
  );
}
