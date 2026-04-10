import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { language } = useI18n();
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
  };
  const title = titleByLang[language] ?? titleByLang.en;
  const text = textByLang[language] ?? textByLang.en;

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            {text}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
