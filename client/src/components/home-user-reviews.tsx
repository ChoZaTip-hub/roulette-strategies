import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Star, Loader2 } from "lucide-react";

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
  adminReply?: string | null;
} | null;

const reviewsCopyByLang: Record<
  string,
  {
    title: string;
    subtitle: string;
    yourReview: string;
    ratingLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    submit: string;
    loginHint: string;
    noReviews: string;
    sent: string;
    sendError: string;
    /** Label above official reply to a review (brand). */
    brandReply: string;
    /** Shown above the form while the review awaits an official reply; hidden once `adminReply` is set. */
    thanksPendingFeedback: string;
  }
> = {
  en: {
    title: "User Reviews",
    subtitle: "Real feedback from users who already use the platform.",
    yourReview: "Your review",
    ratingLabel: "Rating",
    commentLabel: "Comment",
    commentPlaceholder: "Share your experience with the site...",
    submit: "Send review",
    loginHint: "Sign in to leave a review.",
    noReviews: "No reviews yet.",
    sent: "Your review has been sent",
    sendError: "Failed to send review",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Thank you for rating our work!",
  },
  ru: {
    title: "Отзывы пользователей",
    subtitle: "Реальные отзывы пользователей, которые уже пользуются платформой.",
    yourReview: "Ваш отзыв",
    ratingLabel: "Оценка",
    commentLabel: "Комментарий",
    commentPlaceholder: "Поделитесь впечатлением о сайте...",
    submit: "Отправить отзыв",
    loginHint: "Войдите в аккаунт, чтобы оставить отзыв.",
    noReviews: "Пока нет отзывов.",
    sent: "Отзыв отправлен",
    sendError: "Не удалось отправить отзыв",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Спасибо за Вашу оценку нашей работы!",
  },
  es: {
    title: "Reseñas",
    subtitle: "Opiniones reales de usuarios de la plataforma.",
    yourReview: "Tu reseña",
    ratingLabel: "Calificación",
    commentLabel: "Comentario",
    commentPlaceholder: "Comparte tu experiencia...",
    submit: "Enviar reseña",
    loginHint: "Inicia sesión para dejar una reseña.",
    noReviews: "Aún no hay reseñas.",
    sent: "Reseña enviada",
    sendError: "No se pudo enviar la reseña",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "¡Gracias por valorar nuestro trabajo!",
  },
  fr: {
    title: "Avis des utilisateurs",
    subtitle: "Avis réels d'utilisateurs de la plateforme.",
    yourReview: "Votre avis",
    ratingLabel: "Note",
    commentLabel: "Commentaire",
    commentPlaceholder: "Partagez votre expérience...",
    submit: "Envoyer l'avis",
    loginHint: "Connectez-vous pour laisser un avis.",
    noReviews: "Aucun avis pour le moment.",
    sent: "Avis envoyé",
    sendError: "Impossible d'envoyer l'avis",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Merci d'avoir évalué notre travail !",
  },
  de: {
    title: "Nutzerbewertungen",
    subtitle: "Echtes Feedback von Plattform-Nutzern.",
    yourReview: "Ihre Bewertung",
    ratingLabel: "Bewertung",
    commentLabel: "Kommentar",
    commentPlaceholder: "Teilen Sie Ihre Erfahrung...",
    submit: "Bewertung absenden",
    loginHint: "Anmelden, um eine Bewertung zu hinterlassen.",
    noReviews: "Noch keine Bewertungen.",
    sent: "Bewertung gesendet",
    sendError: "Bewertung konnte nicht gesendet werden",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Vielen Dank für Ihre Bewertung unserer Arbeit!",
  },
  pt: {
    title: "Avaliações",
    subtitle: "Feedback real de usuários da plataforma.",
    yourReview: "Sua avaliação",
    ratingLabel: "Nota",
    commentLabel: "Comentário",
    commentPlaceholder: "Compartilhe sua experiência...",
    submit: "Enviar avaliação",
    loginHint: "Faça login para deixar uma avaliação.",
    noReviews: "Ainda não há avaliações.",
    sent: "Avaliação enviada",
    sendError: "Não foi possível enviar a avaliação",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Obrigado por avaliar o nosso trabalho!",
  },
  zh: {
    title: "用户评价",
    subtitle: "来自平台用户的真实反馈。",
    yourReview: "您的评价",
    ratingLabel: "评分",
    commentLabel: "评论",
    commentPlaceholder: "分享您对网站的体验...",
    submit: "提交评价",
    loginHint: "登录后可提交评价。",
    noReviews: "暂无评价。",
    sent: "评价已提交",
    sendError: "无法提交评价",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "感谢您对我们工作的评价！",
  },
  id: {
    title: "Ulasan Pengguna",
    subtitle: "Masukan nyata dari pengguna platform.",
    yourReview: "Ulasan Anda",
    ratingLabel: "Rating",
    commentLabel: "Komentar",
    commentPlaceholder: "Bagikan pengalaman Anda...",
    submit: "Kirim ulasan",
    loginHint: "Masuk untuk memberikan ulasan.",
    noReviews: "Belum ada ulasan.",
    sent: "Ulasan terkirim",
    sendError: "Gagal mengirim ulasan",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Terima kasih atas penilaian Anda atas pekerjaan kami!",
  },
  tr: {
    title: "Kullanıcı Yorumları",
    subtitle: "Platformu kullananlardan gerçek geri bildirim.",
    yourReview: "Yorumunuz",
    ratingLabel: "Puan",
    commentLabel: "Yorum",
    commentPlaceholder: "Siteyle ilgili deneyiminizi yazın...",
    submit: "Yorumu gönder",
    loginHint: "Yorum bırakmak için giriş yapın.",
    noReviews: "Henüz yorum yok.",
    sent: "Yorumunuz gönderildi",
    sendError: "Yorum gönderilemedi",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Çalışmamızı değerlendirdiğiniz için teşekkürler!",
  },
  th: {
    title: "รีวิวจากผู้ใช้",
    subtitle: "ความคิดเห็นจริงจากผู้ใช้ที่ใช้งานแพลตฟอร์มแล้ว",
    yourReview: "รีวิวของคุณ",
    ratingLabel: "คะแนน",
    commentLabel: "ความคิดเห็น",
    commentPlaceholder: "แชร์ประสบการณ์ของคุณกับเว็บไซต์...",
    submit: "ส่งรีวิว",
    loginHint: "เข้าสู่ระบบเพื่อเขียนรีวิว",
    noReviews: "ยังไม่มีรีวิว",
    sent: "ส่งรีวิวของคุณแล้ว",
    sendError: "ส่งรีวิวไม่สำเร็จ",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "ขอบคุณที่ให้คะแนนงานของเรา!",
  },
  vi: {
    title: "Đánh giá người dùng",
    subtitle: "Phản hồi thực tế từ người dùng đã sử dụng nền tảng.",
    yourReview: "Đánh giá của bạn",
    ratingLabel: "Điểm",
    commentLabel: "Bình luận",
    commentPlaceholder: "Chia sẻ trải nghiệm của bạn với trang web...",
    submit: "Gửi đánh giá",
    loginHint: "Đăng nhập để để lại đánh giá.",
    noReviews: "Chưa có đánh giá nào.",
    sent: "Đánh giá của bạn đã được gửi",
    sendError: "Không thể gửi đánh giá",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Cảm ơn bạn đã đánh giá công việc của chúng tôi!",
  },
  km: {
    title: "ការវាយតម្លៃអ្នកប្រើ",
    subtitle: "មតិពិតពីអ្នកប្រើដែលបានប្រើប្រាស់វេទិការួចហើយ។",
    yourReview: "ការវាយតម្លៃរបស់អ្នក",
    ratingLabel: "ការវាយតម្លៃ",
    commentLabel: "មតិ",
    commentPlaceholder: "ចែករំលែកបទពិសោធន៍របស់អ្នក...",
    submit: "ផ្ញើការវាយតម្លៃ",
    loginHint: "ចូលគណនីដើម្បីទុកការវាយតម្លៃ។",
    noReviews: "មិនទាន់មានការវាយតម្លៃទេ។",
    sent: "បានផ្ញើការវាយតម្លៃរបស់អ្នក",
    sendError: "មិនអាចផ្ញើការវាយតម្លៃ",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "សូមអរគុណសម្រាប់ការវាយតម្លៃការងាររបស់យើង!",
  },
  ms: {
    title: "Ulasan Pengguna",
    subtitle: "Maklum balas sebenar daripada pengguna platform.",
    yourReview: "Ulasan anda",
    ratingLabel: "Penilaian",
    commentLabel: "Komen",
    commentPlaceholder: "Kongsi pengalaman anda dengan laman web...",
    submit: "Hantar ulasan",
    loginHint: "Log masuk untuk meninggalkan ulasan.",
    noReviews: "Belum ada ulasan.",
    sent: "Ulasan anda telah dihantar",
    sendError: "Gagal menghantar ulasan",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Terima kasih kerana menilai kerja kami!",
  },
  tl: {
    title: "Mga Review ng User",
    subtitle: "Tunay na feedback mula sa mga gumagamit ng platform.",
    yourReview: "Iyong review",
    ratingLabel: "Rating",
    commentLabel: "Komento",
    commentPlaceholder: "Ibahagi ang karanasan mo sa site...",
    submit: "Ipadala ang review",
    loginHint: "Mag-sign in para mag-iwan ng review.",
    noReviews: "Wala pang review.",
    sent: "Naipadala na ang iyong review",
    sendError: "Hindi maipadala ang review",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "Salamat sa pag-rate sa aming trabaho!",
  },
  ar: {
    title: "مراجعات المستخدمين",
    subtitle: "ملاحظات حقيقية من مستخدمين يستخدمون المنصة بالفعل.",
    yourReview: "مراجعتك",
    ratingLabel: "التقييم",
    commentLabel: "تعليق",
    commentPlaceholder: "شارك تجربتك مع الموقع...",
    submit: "إرسال المراجعة",
    loginHint: "سجّل الدخول لترك مراجعة.",
    noReviews: "لا توجد مراجعات بعد.",
    sent: "تم إرسال مراجعتك",
    sendError: "تعذّر إرسال المراجعة",
    brandReply: "SPIN STRATEGY",
    thanksPendingFeedback: "شكرًا لتقييم عملنا!",
  },
};

export function HomeUserReviewsSection() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { language } = useI18n();
  const reviewsCopy = reviewsCopyByLang[language] ?? reviewsCopyByLang.en;

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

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
    setReviewRating(Math.max(1, Math.min(5, Math.round(Number(ownReview.rating)) || 5)));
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
      const copy = reviewsCopyByLang[language] ?? reviewsCopyByLang.en;
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews/me"] });
      setReviewComment("");
      setReviewRating(5);
      toast({ title: copy.sent });
    },
    onError: () => {
      const copy = reviewsCopyByLang[language] ?? reviewsCopyByLang.en;
      toast({ title: copy.sendError, variant: "destructive" });
    },
  });

  return (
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
                          <p className="text-[11px] text-amber-300/90 font-semibold uppercase tracking-wide">
                            {reviewsCopy.brandReply}
                          </p>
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
                  {ownReview?.adminReply?.trim() ? (
                    <div className="rounded-md border border-amber-500/25 bg-amber-500/8 p-3 mb-1">
                      <p className="text-[11px] text-amber-300/90 font-semibold uppercase tracking-wide">
                        {reviewsCopy.brandReply}
                      </p>
                      <p className="text-sm leading-relaxed text-foreground/90 mt-1">{ownReview.adminReply}</p>
                    </div>
                  ) : null}
                  {ownReview && !ownReview.adminReply?.trim() ? (
                    <p className="text-sm text-muted-foreground leading-snug">{reviewsCopy.thanksPendingFeedback}</p>
                  ) : null}
                  <div className="space-y-2">
                    <span className="text-sm font-medium leading-none" id="review-rating">
                      {reviewsCopy.ratingLabel}
                    </span>
                    <div className="flex items-center gap-0.5" role="group" aria-labelledby="review-rating">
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
                      name="review-comment"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder={reviewsCopy.commentPlaceholder}
                      rows={5}
                      autoComplete="off"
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
  );
}
