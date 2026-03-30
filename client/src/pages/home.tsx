import type { CSSProperties } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  Target, Shield, TrendingUp, Zap, ChevronRight,
  Crown, Gem, Lock, BarChart3, Star, Sparkles, Trophy, Layers, CircleDot, Users,
} from "lucide-react";

function RouletteWheelSVG({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const numbers = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
    5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
  ];
  const redNumbers = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  const segmentAngle = 360 / 37;

  return (
    <svg viewBox="0 0 200 200" className={className} style={style}>
      <defs>
        <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(45, 90%, 55%)" stopOpacity="0.15" />
          <stop offset="70%" stopColor="hsl(45, 80%, 45%)" stopOpacity="0.05" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(45, 80%, 50%)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="hsl(220, 25%, 10%)" stopOpacity="1" />
        </radialGradient>
        <filter id="goldGlow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <circle cx="100" cy="100" r="99" fill="none" stroke="hsl(45, 70%, 45%)" strokeWidth="2" opacity="0.5" filter="url(#goldGlow)" />
      <circle cx="100" cy="100" r="97" fill="none" stroke="hsl(45, 80%, 50%)" strokeWidth="0.8" opacity="0.7" />
      <circle cx="100" cy="100" r="89" fill="none" stroke="hsl(45, 70%, 40%)" strokeWidth="0.5" opacity="0.4" />
      {numbers.map((num, i) => {
        const startAngle = (i * segmentAngle - 90) * (Math.PI / 180);
        const endAngle = ((i + 1) * segmentAngle - 90) * (Math.PI / 180);
        const innerR = 48;
        const outerR = 88;

        const x1 = 100 + outerR * Math.cos(startAngle);
        const y1 = 100 + outerR * Math.sin(startAngle);
        const x2 = 100 + outerR * Math.cos(endAngle);
        const y2 = 100 + outerR * Math.sin(endAngle);
        const x3 = 100 + innerR * Math.cos(endAngle);
        const y3 = 100 + innerR * Math.sin(endAngle);
        const x4 = 100 + innerR * Math.cos(startAngle);
        const y4 = 100 + innerR * Math.sin(startAngle);

        const midAngle = ((i + 0.5) * segmentAngle - 90) * (Math.PI / 180);
        const textR = 70;
        const tx = 100 + textR * Math.cos(midAngle);
        const ty = 100 + textR * Math.sin(midAngle);

        const color = num === 0 ? "#16a34a" : redNumbers.includes(num) ? "#991b1b" : "#111827";

        return (
          <g key={num}>
            <path
              d={`M ${x1} ${y1} A ${outerR} ${outerR} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 0 0 ${x4} ${y4} Z`}
              fill={color}
              stroke="hsl(45, 60%, 35%)"
              strokeWidth="0.4"
            />
            <text
              x={tx}
              y={ty}
              textAnchor="middle"
              dominantBaseline="central"
              fill="white"
              fontSize="5.5"
              fontWeight="700"
              fontFamily="Cinzel, serif"
              transform={`rotate(${(i + 0.5) * segmentAngle}, ${tx}, ${ty})`}
            >
              {num}
            </text>
          </g>
        );
      })}
      <circle cx="100" cy="100" r="48" fill="url(#centerGlow)" stroke="hsl(45, 60%, 40%)" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="35" fill="none" stroke="hsl(45, 60%, 35%)" strokeWidth="0.4" opacity="0.5" />
      <circle cx="100" cy="100" r="20" fill="none" stroke="hsl(45, 60%, 35%)" strokeWidth="0.3" opacity="0.3" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
        const rad = (angle - 90) * (Math.PI / 180);
        const x1p = 100 + 20 * Math.cos(rad);
        const y1p = 100 + 20 * Math.sin(rad);
        const x2p = 100 + 35 * Math.cos(rad);
        const y2p = 100 + 35 * Math.sin(rad);
        return (
          <line key={angle} x1={x1p} y1={y1p} x2={x2p} y2={y2p} stroke="hsl(45, 60%, 40%)" strokeWidth="0.3" opacity="0.4" />
        );
      })}
      <circle cx="100" cy="100" r="5" fill="hsl(45, 80%, 50%)" opacity="0.6" />
      <circle cx="100" cy="100" r="2" fill="hsl(45, 90%, 65%)" opacity="0.8" />
      <circle cx="100" cy="100" r="98" fill="url(#wheelGlow)" />
    </svg>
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
    <Card className="casino-border-glow casino-shimmer" data-testid={testId}>
      <CardContent className="p-5 sm:p-8 text-center">
        <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-5">
          <Icon className="h-5 w-5 sm:h-7 sm:w-7 text-amber-500" />
        </div>
        <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{title}</h3>
        <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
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
  };
  const profitLabel = profitLabelByLang[language] ?? profitLabelByLang.en;
  const usersLabel = usersLabelByLang[language] ?? usersLabelByLang.en;

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden pt-16 sm:pt-24 md:pt-32 lg:pt-36 pb-8 sm:pb-10 md:pb-12 lg:pb-16 min-h-[22rem] sm:min-h-[30rem] md:min-h-[38rem] lg:min-h-[min(52rem,92vh)]">
        <div className="absolute inset-0 z-0 casino-hero-gradient" />

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
        </div>

        <div className="absolute top-1/2 right-0 translate-x-[30%] sm:translate-x-[20%] -translate-y-1/2 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] md:w-[600px] md:h-[600px] lg:w-[700px] lg:h-[700px] opacity-[0.12] pointer-events-none">
          <RouletteWheelSVG className="w-full h-full animate-spin-slow" />
        </div>

        <div className="absolute top-1/2 left-0 -translate-x-[60%] -translate-y-1/2 w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] md:w-[400px] md:h-[400px] opacity-[0.06] pointer-events-none">
          <RouletteWheelSVG className="w-full h-full animate-spin-slow" style={{ animationDirection: "reverse", animationDuration: "30s" }} />
        </div>

        <div className="absolute top-10 left-[10%] w-2 h-2 rounded-full bg-amber-500/30 animate-pulse-glow" />
        <div className="absolute top-20 right-[15%] w-1.5 h-1.5 rounded-full bg-red-500/30 animate-pulse-glow" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-20 left-[20%] w-1 h-1 rounded-full bg-amber-400/40 animate-pulse-glow" style={{ animationDelay: "2s" }} />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full border border-amber-500/25 bg-amber-500/5 text-amber-400/90 text-xs sm:text-sm font-display font-bold tracking-[0.12em] sm:tracking-[0.18em] uppercase mb-4 sm:mb-8" data-testid="badge-premium">
              <Crown className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span>{t.home.premiumPlatform}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight mb-3 sm:mb-4 text-white leading-[1.1]" data-testid="heading-hero">
              {heroHeadline.line1}
              <br />
              <span className="casino-gold-text">{heroHeadline.line2}</span>
            </h1>

            <div className="casino-divider max-w-[150px] sm:max-w-[200px] my-4 sm:my-6" />

            <p className="text-sm sm:text-lg md:text-xl font-description text-gray-400 max-w-xl mb-6 sm:mb-10 leading-relaxed font-light" data-testid="text-hero-description">
              {t.home.heroDescription}
            </p>

            <div className="flex flex-wrap gap-3 sm:gap-4">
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
                  <Link href="/auth">
                    <Button size="lg" className="text-sm font-semibold" data-testid="link-get-started">
                      {t.home.getStarted}
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/auth">
                    <Button
                      size="lg"
                      variant="outline"
                      className="text-sm font-semibold border-2 border-amber-400 text-amber-200 hover:text-amber-100 hover:border-amber-300 hover:bg-amber-500/10"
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

      <section className="pt-1 pb-2 sm:pt-2 sm:pb-3 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <Card className="casino-border-glow overflow-visible">
              <CardContent className="p-3 sm:p-6">
                <StatItem value="5" label={t.home.numbersCovered} icon={CircleDot} testId="stat-numbers" />
              </CardContent>
            </Card>
            <Card className="casino-border-glow overflow-visible">
              <CardContent className="p-3 sm:p-6">
                <StatItem value="24" label={t.home.progressionSteps} icon={Layers} testId="stat-steps" />
              </CardContent>
            </Card>
            <Card className="casino-border-glow overflow-visible">
              <CardContent className="p-3 sm:p-6">
                <StatItem value="36x" label={profitLabel} icon={Trophy} testId="stat-profit" />
              </CardContent>
            </Card>
            <Card className="casino-border-glow overflow-visible">
              <CardContent className="p-3 sm:p-6">
                <StatItem value="1000+" label={usersLabel} icon={Users} testId="stat-users" />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-6 sm:py-10 md:py-14 px-3 sm:px-6">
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
            <div className="rounded-xl border border-border/40 shadow-sm overflow-hidden">
              <img
                src="/how-to-play-green-table.png"
                alt=""
                width={1024}
                height={569}
                decoding="async"
                className="w-full h-auto max-w-[1024px] mx-auto block [image-rendering:high-quality]"
              />
            </div>
            <p className="text-xs text-muted-foreground text-center font-description">
              {t.home.howItWorksIllustrationCaption}
            </p>
          </div>
        </div>
      </section>

      <section className="py-6 sm:py-10 md:py-12 px-3 sm:px-6">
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
              {language === "ru"
                ? "Стратегии для рулетки, которые более 1000 людей используют, чтобы играть по системе, а не на удачу."
                : "Roulette strategies used by over 1000 people to play by system, not by luck."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
            <Card className="casino-border-glow" data-testid="card-versioned-strategies">
              <CardContent className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-red-600/10 border border-red-600/20 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.versionedStrategies}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.versionedStrategiesDesc}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="casino-border-glow" data-testid="card-smart-progression">
              <CardContent className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.smartProgression}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.smartProgressionDesc}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="casino-border-glow" data-testid="card-cooldown-protection">
              <CardContent className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-green-600/10 border border-green-600/20 flex items-center justify-center flex-shrink-0">
                  <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.cooldownProtection}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.cooldownProtectionDesc}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="casino-border-glow" data-testid="card-unit-economy">
              <CardContent className="p-4 sm:p-6 flex gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-md bg-purple-600/10 border border-purple-600/20 flex items-center justify-center flex-shrink-0">
                  <Gem className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold mb-2 sm:mb-3 tracking-wide">{t.home.unitBasedEconomy}</h3>
                  <p className="text-base sm:text-sm font-description text-muted-foreground leading-relaxed">{t.home.unitBasedEconomyDesc}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-6 sm:py-10 md:py-12 px-3 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <Card className="casino-border-glow overflow-visible relative">
            <div className="absolute inset-0 rounded-md casino-hero-gradient opacity-50" />
            <CardContent className="p-6 sm:p-12 text-center relative">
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
                  <Link href="/auth">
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

      {/* Global footer is rendered from App layout */}
    </div>
  );
}
