import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CtaRouletteTableBackdropFitted } from "@/components/cta-roulette-table-backdrop";
import { HowItWorksTableDemo } from "@/components/how-it-works-table-demo";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Target, Shield, TrendingUp, Zap, ChevronRight,
  Crown, Gem, Lock, BarChart3, Star, Sparkles, Trophy, Layers, CircleDot, Users, Loader2,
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
  const { toast } = useToast();
  const { t, language } = useI18n();
  type PublicReview = {
    id: number;
    rating: number;
    comment: string;
    createdAt: string;
    author: string;
    adminReply: string | null;
  };
  type OwnReview = {
    id: number;
    rating: number;
    comment: string;
  } | null;

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const reviewsCopyByLang: Record<string, {
    title: string;
    subtitle: string;
    yourReview: string;
    ratingLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    submit: string;
    loginHint: string;
    noReviews: string;
    saved: string;
    saveError: string;
  }> = {
    en: {
      title: "User Reviews",
      subtitle: "Real feedback from users who already use the platform.",
      yourReview: "Your review",
      ratingLabel: "Rating",
      commentLabel: "Comment",
      commentPlaceholder: "Share your experience with the site...",
      submit: "Save review",
      loginHint: "Sign in to leave a review.",
      noReviews: "No reviews yet.",
      saved: "Review saved",
      saveError: "Failed to save review",
    },
    ru: {
      title: "Отзывы пользователей",
      subtitle: "Реальные отзывы пользователей, которые уже пользуются платформой.",
      yourReview: "Ваш отзыв",
      ratingLabel: "Оценка",
      commentLabel: "Комментарий",
      commentPlaceholder: "Поделитесь впечатлением о сайте...",
      submit: "Сохранить отзыв",
      loginHint: "Войдите в аккаунт, чтобы оставить отзыв.",
      noReviews: "Пока нет отзывов.",
      saved: "Отзыв сохранен",
      saveError: "Не удалось сохранить отзыв",
    },
    es: { title: "Reseñas", subtitle: "Opiniones reales de usuarios de la plataforma.", yourReview: "Tu reseña", ratingLabel: "Calificación", commentLabel: "Comentario", commentPlaceholder: "Comparte tu experiencia...", submit: "Guardar reseña", loginHint: "Inicia sesión para dejar una reseña.", noReviews: "Aún no hay reseñas.", saved: "Reseña guardada", saveError: "No se pudo guardar la reseña" },
    fr: { title: "Avis des utilisateurs", subtitle: "Avis réels d'utilisateurs de la plateforme.", yourReview: "Votre avis", ratingLabel: "Note", commentLabel: "Commentaire", commentPlaceholder: "Partagez votre expérience...", submit: "Enregistrer l'avis", loginHint: "Connectez-vous pour laisser un avis.", noReviews: "Aucun avis pour le moment.", saved: "Avis enregistré", saveError: "Impossible d'enregistrer l'avis" },
    de: { title: "Nutzerbewertungen", subtitle: "Echtes Feedback von Plattform-Nutzern.", yourReview: "Ihre Bewertung", ratingLabel: "Bewertung", commentLabel: "Kommentar", commentPlaceholder: "Teilen Sie Ihre Erfahrung...", submit: "Bewertung speichern", loginHint: "Anmelden, um eine Bewertung zu hinterlassen.", noReviews: "Noch keine Bewertungen.", saved: "Bewertung gespeichert", saveError: "Bewertung konnte nicht gespeichert werden" },
    pt: { title: "Avaliações", subtitle: "Feedback real de usuários da plataforma.", yourReview: "Sua avaliação", ratingLabel: "Nota", commentLabel: "Comentário", commentPlaceholder: "Compartilhe sua experiência...", submit: "Salvar avaliação", loginHint: "Faça login para deixar uma avaliação.", noReviews: "Ainda não há avaliações.", saved: "Avaliação salva", saveError: "Não foi possível salvar a avaliação" },
    zh: { title: "用户评价", subtitle: "来自平台用户的真实反馈。", yourReview: "您的评价", ratingLabel: "评分", commentLabel: "评论", commentPlaceholder: "分享您对网站的体验...", submit: "保存评价", loginHint: "登录后可提交评价。", noReviews: "暂无评价。", saved: "评价已保存", saveError: "无法保存评价" },
    id: { title: "Ulasan Pengguna", subtitle: "Masukan nyata dari pengguna platform.", yourReview: "Ulasan Anda", ratingLabel: "Rating", commentLabel: "Komentar", commentPlaceholder: "Bagikan pengalaman Anda...", submit: "Simpan ulasan", loginHint: "Masuk untuk memberikan ulasan.", noReviews: "Belum ada ulasan.", saved: "Ulasan disimpan", saveError: "Gagal menyimpan ulasan" },
    tr: { title: "Kullanıcı Yorumları", subtitle: "Platformu kullananlardan gerçek geri bildirim.", yourReview: "Yorumunuz", ratingLabel: "Puan", commentLabel: "Yorum", commentPlaceholder: "Siteyle ilgili deneyiminizi yazın...", submit: "Yorumu kaydet", loginHint: "Yorum bırakmak için giriş yapın.", noReviews: "Henüz yorum yok.", saved: "Yorum kaydedildi", saveError: "Yorum kaydedilemedi" },
  };
  const reviewsCopy = reviewsCopyByLang[language] ?? reviewsCopyByLang.en;

  const { data: publicReviews = [] } = useQuery<PublicReview[]>({
    queryKey: ["/api/reviews"],
    queryFn: async () => {
      const res = await fetch("/api/reviews?limit=9", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json();
    },
  });

  const { data: ownReview } = useQuery<OwnReview>({
    queryKey: ["/api/reviews/me"],
    queryFn: async () => {
      const res = await fetch("/api/reviews/me", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load own review");
      return res.json();
    },
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!ownReview) return;
    setReviewRating(
      Math.max(1, Math.min(5, Math.round(Number(ownReview.rating)) || 5))
    );
    setReviewComment(ownReview.comment ?? "");
  }, [ownReview?.id]);

  const saveReviewMutation = useMutation({
    mutationFn: async () => {
      const rating = Math.max(1, Math.min(5, reviewRating));
      const comment = reviewComment.trim();
      if (comment.length < 10) {
        throw new Error("Comment is too short");
      }
      const res = await apiRequest("POST", "/api/reviews", { rating, comment });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews/me"] });
      toast({ title: reviewsCopy.saved });
    },
    onError: () => {
      toast({ title: reviewsCopy.saveError, variant: "destructive" });
    },
  });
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
      <section className="relative overflow-hidden pt-10 sm:pt-16 md:pt-20 lg:pt-24 pb-8 sm:pb-10 md:pb-12 lg:pb-16 min-h-88 sm:min-h-120 md:min-h-152 lg:min-h-[min(52rem,92vh)]">
        <div className="absolute inset-0 z-0 casino-hero-gradient" />

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-amber-500/20 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-linear-to-r from-transparent via-amber-500/20 to-transparent" />
        </div>

        <div className="absolute top-1/2 right-0 translate-x-[30%] sm:translate-x-[20%] -translate-y-1/2 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] md:w-[600px] md:h-[600px] lg:w-[700px] lg:h-[700px] opacity-[0.12] pointer-events-none">
          <HeroRouletteArt className="animate-spin-slow" />
        </div>

        <div className="absolute top-1/2 left-0 -translate-x-[60%] -translate-y-1/2 w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] md:w-[400px] md:h-[400px] opacity-[0.06] pointer-events-none">
          <HeroRouletteArt className="animate-spin-slow" style={{ animationDirection: "reverse", animationDuration: "30s" }} />
        </div>

        <div className="absolute top-10 left-[10%] w-2 h-2 rounded-full bg-amber-500/30 animate-pulse-glow" />
        <div className="absolute top-20 right-[15%] w-1.5 h-1.5 rounded-full bg-red-500/30 animate-pulse-glow" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-20 left-[20%] w-1 h-1 rounded-full bg-amber-400/40 animate-pulse-glow" style={{ animationDelay: "2s" }} />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full border border-amber-500/25 bg-amber-500/5 text-amber-400/90 text-xs sm:text-sm font-display font-bold tracking-[0.12em] sm:tracking-[0.18em] uppercase mb-3 sm:mb-6" data-testid="badge-premium">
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

        {/* Линия ровно на стыке hero и следующего блока (без зазора под секцией) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20" aria-hidden>
          <div className="home-gold-section-rule" />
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
          <Card className="casino-border-glow cta-aurora-outline overflow-hidden relative">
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

      <section className="relative z-10 pb-6 sm:pb-10 md:pb-12 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 text-amber-500/80 text-lg sm:text-xl md:text-2xl font-display font-bold tracking-tight mb-3 sm:mb-4">
              <Star className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span>{reviewsCopy.title}</span>
            </div>
            <p className="text-muted-foreground font-description max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
              {reviewsCopy.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardContent className="p-4 sm:p-6">
                {publicReviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{reviewsCopy.noReviews}</p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {publicReviews.map((review) => (
                      <div key={review.id} className="rounded-lg border border-border/60 p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs text-muted-foreground">{review.author}</span>
                          <span className="text-amber-400 text-sm">{`${"★".repeat(Math.max(1, Math.min(5, review.rating)))}`}</span>
                        </div>
                        <p className="text-sm leading-relaxed text-foreground/95">{review.comment}</p>
                        {review.adminReply ? (
                          <div className="mt-2 rounded-md border border-amber-500/25 bg-amber-500/8 p-2">
                            <p className="text-[11px] text-amber-300/90 uppercase tracking-wide">Site reply</p>
                            <p className="text-sm leading-relaxed text-foreground/90">{review.adminReply}</p>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 sm:p-6">
                <h3 className="font-display text-lg tracking-tight mb-4">{reviewsCopy.yourReview}</h3>
                {isAuthenticated ? (
                  <form
                    className="space-y-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveReviewMutation.mutate();
                    }}
                  >
                    <div className="space-y-2">
                      <span className="text-sm font-medium leading-none" id="review-rating">
                        {reviewsCopy.ratingLabel}
                      </span>
                      <div
                        className="flex items-center gap-0.5"
                        role="group"
                        aria-labelledby="review-rating"
                      >
                        {[1, 2, 3, 4, 5].map((n) => {
                          const active = n <= reviewRating;
                          return (
                            <button
                              key={n}
                              type="button"
                              className="p-0.5 rounded transition-transform hover:scale-110 focus-visible:outline focus-visible:ring-2 focus-visible:ring-amber-400/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                              onClick={() => setReviewRating(n)}
                              aria-label={`${n} / 5`}
                            >
                              <Star
                                className={
                                  "h-7 w-7 sm:h-8 sm:w-8 transition-colors " +
                                  (active
                                    ? "fill-amber-400/95 text-amber-200 drop-shadow-[0_0_6px_hsla(43,96%,55%,0.4)]"
                                    : "fill-none text-amber-500/30 stroke-amber-600/55")
                                }
                                strokeWidth={active ? 0 : 1.25}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="review-comment">{reviewsCopy.commentLabel}</Label>
                      <Textarea
                        id="review-comment"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder={reviewsCopy.commentPlaceholder}
                        rows={5}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={saveReviewMutation.isPending}>
                      {saveReviewMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      {reviewsCopy.submit}
                    </Button>
                  </form>
                ) : (
                  <p className="text-sm text-muted-foreground">{reviewsCopy.loginHint}</p>
                )}
              </CardContent>
            </Card>
          </div>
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
