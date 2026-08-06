import { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { Cookie } from "lucide-react";

const COOKIE_STORAGE_KEY = "roulettestrat_cookies_accepted";

const COOKIE_TEXT: Record<string, { message: string; detail: string; privacy: string; accept: string }> = {
  en: {
    message: "This site uses cookies and similar storage so the service can work.",
    detail:
      "Session cookie (httpOnly) when you sign in; browser local storage for language and this choice; optional UI cookie for layout. Support chat, if shown, may use its own cookies.",
    privacy: "Privacy Policy",
    accept: "Accept",
  },
  ru: {
    message: "Сайт использует cookie и похожие технологии хранения для работы сервиса.",
    detail:
      "Cookie сеанса (httpOnly) после входа; локальное хранилище браузера для языка и этого выбора; при необходимости cookie интерфейса. Виджет поддержки, если включён, может ставить свои cookie.",
    privacy: "Политика конфиденциальности",
    accept: "Принять",
  },
  es: {
    message: "Este sitio usa cookies y almacenamiento similar para que el servicio funcione.",
    detail:
      "Cookie de sesión (httpOnly) al iniciar sesión; almacenamiento local para el idioma y esta elección; cookie opcional de la interfaz. El chat de soporte, si está activo, puede usar cookies propias.",
    privacy: "Política de privacidad",
    accept: "Aceptar",
  },
  fr: {
    message: "Ce site utilise des cookies et un stockage similaire pour faire fonctionner le service.",
    detail:
      "Cookie de session (httpOnly) après connexion ; stockage local pour la langue et ce choix ; cookie d’interface optionnel. Le chat d’assistance, s’il est affiché, peut utiliser ses propres cookies.",
    privacy: "Politique de confidentialité",
    accept: "Accepter",
  },
  de: {
    message: "Diese Website verwendet Cookies und ähnliche Speicherung für den Betrieb.",
    detail:
      "Sitzungs-Cookie (httpOnly) nach Anmeldung; lokaler Speicher für Sprache und diese Auswahl; optionales UI-Cookie. Der Support-Chat kann eigene Cookies setzen.",
    privacy: "Datenschutz",
    accept: "Akzeptieren",
  },
  pt: {
    message: "Este site usa cookies e armazenamento semelhante para o serviço funcionar.",
    detail:
      "Cookie de sessão (httpOnly) ao iniciar sessão; armazenamento local para o idioma e esta escolha; cookie opcional da interface. O chat de suporte pode usar cookies próprios.",
    privacy: "Política de privacidade",
    accept: "Aceitar",
  },
  zh: {
    message: "本网站使用 Cookie 及类似存储以提供服务。",
    detail:
      "登录后会话 Cookie（httpOnly）；浏览器本地存储用于语言及本选择；可选界面 Cookie。若显示客服聊天，其可能使用自有 Cookie。",
    privacy: "隐私政策",
    accept: "接受",
  },
  id: {
    message: "Situs ini menggunakan cookie dan penyimpanan serupa agar layanan berfungsi.",
    detail:
      "Cookie sesi (httpOnly) setelah masuk; penyimpanan lokal untuk bahasa dan pilihan ini; cookie UI opsional. Widget obrolan dukungan dapat menggunakan cookie sendiri.",
    privacy: "Kebijakan privasi",
    accept: "Terima",
  },
  tr: {
    message: "Bu site hizmetin çalışması için çerez ve benzeri depolama kullanır.",
    detail:
      "Giriş yaptığınızda oturum çerezi (httpOnly); dil ve bu seçim için tarayıcı yerel depolaması; isteğe bağlı arayüz çerezi. Destek sohbeti gösterilirse kendi çerezlerini kullanabilir.",
    privacy: "Gizlilik politikası",
    accept: "Kabul et",
  },
  th: {
    message: "เว็บไซต์นี้ใช้คุกกี้และการจัดเก็บที่คล้ายกันเพื่อให้บริการทำงาน",
    detail:
      "คุกกี้เซสชัน (httpOnly) เมื่อเข้าสู่ระบบ; ที่เก็บในเบราว์เซอร์สำหรับภาษาและการเลือกนี้; คุกกี้ UI ตามต้องการ แชทสนับสนุนอาจใช้คุกกี้ของตนเอง",
    privacy: "นโยบายความเป็นส่วนตัว",
    accept: "ยอมรับ",
  },
  vi: {
    message: "Trang web sử dụng cookie và lưu trữ tương tự để dịch vụ hoạt động.",
    detail:
      "Cookie phiên (httpOnly) khi đăng nhập; bộ nhớ cục bộ cho ngôn ngữ và lựa chọn này; cookie giao diện tùy chọn. Chat hỗ trợ có thể dùng cookie riêng.",
    privacy: "Chính sách bảo mật",
    accept: "Chấp nhận",
  },
  km: {
    message: "គេហទំព័រនេះប្រើ cookies និងការផ្ទុកស្រដៀងគ្នា ដើម្បីឲ្យសេវាដំណើរការ។",
    detail:
      "Cookie សម័យ (httpOnly) នៅពេលចូល; ការផ្ទុកក្នុងមូលដ្ឋានសម្រាប់ភាសា និងការជ្រើសរើសនេះ; cookie UI ជម្រើស។ ជជែកជំនួយអាចប្រើ cookies ផ្ទាល់ខ្លួន។",
    privacy: "គោលការណ៍ភាពឯកជន",
    accept: "យល់ព្រម",
  },
  ms: {
    message: "Laman ini menggunakan kuki dan storan serupa supaya perkhidmatan berfungsi.",
    detail:
      "Kuki sesi (httpOnly) apabila log masuk; storan tempatan untuk bahasa dan pilihan ini; kuki UI pilihan. Sembang sokongan mungkin menggunakan kuki sendiri.",
    privacy: "Dasar Privasi",
    accept: "Terima",
  },
  tl: {
    message: "Gumagamit ang site na ito ng cookies at katulad na storage para gumana ang serbisyo.",
    detail:
      "Session cookie (httpOnly) kapag nag-sign in; local storage para sa wika at pagpipiliang ito; opsyonal na UI cookie. Maaaring gumamit ng sariling cookies ang support chat.",
    privacy: "Patakaran sa Privacy",
    accept: "Tanggapin",
  },
  ar: {
    message: "يستخدم هذا الموقع ملفات تعريف الارتباط وتخزينًا مشابهًا لتشغيل الخدمة.",
    detail:
      "ملف تعريف ارتباط للجلسة (httpOnly) عند تسجيل الدخول؛ تخزين محلي للغة وهذا الاختيار؛ ملف اختياري للواجهة. قد تستخدم دردشة الدعم ملفاتها الخاصة.",
    privacy: "سياسة الخصوصية",
    accept: "قبول",
  },
};

function hasAcceptedCookies(): boolean {
  try {
    return Boolean(localStorage.getItem(COOKIE_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function CookieConsent() {
  const { language } = useI18n();
  const [visible, setVisible] = useState(
    () => typeof window !== "undefined" && !hasAcceptedCookies(),
  );

  function accept() {
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, "true");
    } catch {
      /* storage blocked — hide bar anyway so the page stays usable */
    }
    setVisible(false);
  }

  if (!visible) return null;

  const t = COOKIE_TEXT[language] ?? COOKIE_TEXT.en;

  return createPortal(
    <div
      className="pointer-events-auto fixed bottom-0 left-0 right-0 z-[10000] px-4 py-4 sm:px-6 bg-card/95 backdrop-blur-md border-t border-border shadow-lg"
      role="dialog"
      aria-label="Cookie consent"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="font-description text-sm text-muted-foreground flex-1 flex flex-col gap-2">
          <p className="flex items-start gap-2 m-0">
            <Cookie className="h-5 w-5 text-amber-500/80 shrink-0 mt-0.5" aria-hidden />
            <span>
              {t.message}{" "}
              <span className="text-xs sm:text-sm leading-relaxed block mt-1.5 text-muted-foreground/90">
                {t.detail}{" "}
                <Link href="/legal/privacy" className="text-amber-500/90 hover:text-amber-400 underline underline-offset-2">
                  {t.privacy}
                </Link>
                .
              </span>
            </span>
          </p>
        </div>
        <Button onClick={accept} size="sm" className="shrink-0">
          {t.accept}
        </Button>
      </div>
    </div>,
    document.body,
  );
}
