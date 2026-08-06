import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const { language, t } = useI18n();
  const titleByLang: Record<string, string> = {
    en: "404 Page Not Found",
    ru: "404 Страница не найдена",
    es: "404 Página no encontrada",
    fr: "404 Page non trouvée",
    de: "404 Seite nicht gefunden",
    pt: "404 Página não encontrada",
    zh: "404 页面未找到",
    id: "404 Halaman tidak ditemukan",
    tr: "404 Sayfa bulunamadı",
    th: "404 ไม่พบหน้า",
    vi: "404 Không tìm thấy trang",
    km: "404 រកមិនឃើញទំព័រ",
    ms: "404 Halaman tidak dijumpai",
    tl: "404 Hindi natagpuan ang pahina",
    ar: "404 الصفحة غير موجودة",
  };
  const textByLang: Record<string, string> = {
    en: "This page does not exist.",
    ru: "Эта страница не существует.",
    es: "Esta página no existe.",
    fr: "Cette page n'existe pas.",
    de: "Diese Seite existiert nicht.",
    pt: "Esta página não existe.",
    zh: "该页面不存在。",
    id: "Halaman ini tidak ada.",
    tr: "Bu sayfa mevcut değil.",
    th: "ไม่มีหน้านี้อยู่",
    vi: "Trang này không tồn tại.",
    km: "ទំព័រនេះមិនមានទេ។",
    ms: "Halaman ini tidak wujud.",
    tl: "Hindi umiiral ang pahinang ito.",
    ar: "هذه الصفحة غير موجودة.",
  };
  const title = titleByLang[language] ?? titleByLang.en;
  const text = textByLang[language] ?? textByLang.en;

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-xl border-border/80 shadow-lg">
        <CardContent className="p-6 sm:p-10">
          <p className="mb-6 text-center text-sm font-medium uppercase tracking-widest text-muted-foreground">
            {title}
          </p>

          <div
            className="flex flex-col items-center justify-center gap-8 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] px-6 py-10 sm:px-10 sm:py-14 shadow-[inset_0_1px_0_rgba(251,191,36,0.12),0_0_40px_rgba(245,158,11,0.08)]"
            role="alert"
          >
            <div
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-amber-400/50 bg-gradient-to-b from-amber-500/25 to-amber-950/20 shadow-[0_0_28px_rgba(245,158,11,0.2)]"
              aria-hidden
            >
              <span className="font-display text-6xl font-black leading-none casino-gold-text">!</span>
            </div>

            <p className="text-center text-2xl font-display font-bold leading-snug tracking-tight text-balance sm:text-3xl md:text-4xl casino-gold-text">
              {text}
            </p>
          </div>

          <div className="mt-8 flex justify-center">
            <Button asChild variant="outline" className="border-amber-500/30 hover:bg-amber-500/10">
              <Link href="/">{t.nav.home}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
