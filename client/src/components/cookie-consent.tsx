import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { Cookie } from "lucide-react";

const COOKIE_STORAGE_KEY = "roulettestrat_cookies_accepted";

const COOKIE_TEXT: Record<string, { message: string; accept: string }> = {
  en: { message: "We use cookies to improve your experience and remember your preferences. By continuing, you accept our use of cookies.", accept: "Accept" },
  ru: { message: "Мы используем файлы cookie для удобства и сохранения настроек. Продолжая, вы принимаете использование cookie.", accept: "Принять" },
  es: { message: "Usamos cookies para mejorar tu experiencia y recordar tus preferencias. Al continuar, aceptas su uso.", accept: "Aceptar" },
  fr: { message: "Nous utilisons des cookies pour améliorer votre expérience et mémoriser vos préférences. En continuant, vous acceptez leur utilisation.", accept: "Accepter" },
  de: { message: "Wir verwenden Cookies, um Ihre Erfahrung zu verbessern und Einstellungen zu speichern. Mit dem Fortfahren akzeptieren Sie die Nutzung von Cookies.", accept: "Akzeptieren" },
  pt: { message: "Utilizamos cookies para melhorar a sua experiência e guardar as suas preferências. Ao continuar, aceita o seu uso.", accept: "Aceitar" },
  zh: { message: "我们使用 Cookie 以改善您的体验并记住您的偏好。继续即表示您接受我们使用 Cookie。", accept: "接受" },
  id: {
    message:
      "Kami menggunakan cookie untuk meningkatkan pengalaman Anda dan mengingat preferensi. Dengan melanjutkan, Anda menerima penggunaan cookie.",
    accept: "Terima",
  },
};

export function CookieConsent() {
  const { language } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem(COOKIE_STORAGE_KEY);
    if (!accepted) setVisible(true);
  }, []);

  function accept() {
    localStorage.setItem(COOKIE_STORAGE_KEY, "true");
    setVisible(false);
  }

  if (!visible) return null;

  const t = COOKIE_TEXT[language] ?? COOKIE_TEXT.en;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[100] px-4 py-4 sm:px-6 bg-card/95 backdrop-blur-md border-t border-border shadow-lg"
      role="dialog"
      aria-label="Cookie consent"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="font-description text-sm text-muted-foreground flex-1 flex items-center gap-2">
          <Cookie className="h-5 w-5 text-amber-500/80 flex-shrink-0" />
          {t.message}
        </p>
        <Button onClick={accept} size="sm" className="flex-shrink-0">
          {t.accept}
        </Button>
      </div>
    </div>
  );
}
