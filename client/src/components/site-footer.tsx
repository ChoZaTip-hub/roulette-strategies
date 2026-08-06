import { SiteLogo } from "@/components/site-logo";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { SITE_CONTACT_EMAIL } from "@shared/schema";
import { SocialMediaIconLinks } from "@/components/social-media-links";

function scrollToTopAfterFooterNav() {
  const run = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };
  run();
  requestAnimationFrame(run);
  setTimeout(run, 0);
  setTimeout(run, 80);
}

const FOOTER_TEXT: Record<string, { mainLines: string[]; ageNote: string }> = {
  en: {
    mainLines: [
      "This is not a game or financial product.",
      "It is not a call to gamble or visit casinos.",
      "Recommendations are informational only.",
    ],
    ageNote: "Only 18+ and must be conscious.",
  },
  ru: {
    mainLines: [
      "Это не игра и не финансовый продукт.",
      "Это не призыв к ставкам или посещению казино.",
      "Рекомендации носят исключительно информационный характер.",
    ],
    ageNote: "Только 18+ и должно быть осознанным.",
  },
  es: {
    mainLines: [
      "Esto no es un juego ni un producto financiero.",
      "No es una invitación a apostar ni a visitar casinos.",
      "Las recomendaciones son solo informativas.",
    ],
    ageNote: "Solo 18+ y debe ser consciente.",
  },
  fr: {
    mainLines: [
      "Ce n’est ni un jeu ni un produit financier.",
      "Ce n’est pas un appel à parier ou à visiter des casinos.",
      "Les recommandations sont purement informatives.",
    ],
    ageNote: "18+ uniquement et usage conscient.",
  },
  de: {
    mainLines: [
      "Dies ist weder ein Spiel noch ein Finanzprodukt.",
      "Es ist keine Aufforderung zum Spielen oder zum Besuch von Casinos.",
      "Die Empfehlungen dienen ausschließlich Informationszwecken.",
    ],
    ageNote: "Nur 18+ und bewusst nutzen.",
  },
  pt: {
    mainLines: [
      "Isto não é um jogo nem um produto financeiro.",
      "Não é um convite para apostar ou visitar casinos.",
      "As recomendações são apenas informativas.",
    ],
    ageNote: "Apenas 18+ e de forma consciente.",
  },
  zh: {
    mainLines: [
      "本平台不是游戏或金融产品。",
      "也不是鼓励赌博或前往赌场。",
      "所有建议仅供参考。",
    ],
    ageNote: "仅限18+，请理性对待。",
  },
  id: {
    mainLines: [
      "Ini bukan permainan atau produk keuangan.",
      "Bukan ajakan untuk berjudi atau mengunjungi kasino.",
      "Rekomendasi hanya bersifat informasi.",
    ],
    ageNote: "Hanya 18+ dan harus disadari.",
  },
  tr: {
    mainLines: [
      "Bu bir oyun veya finansal ürün değildir.",
      "Kumar oynamaya veya kumarhane ziyaretine çağrı niteliği taşımaz.",
      "Öneriler yalnızca bilgilendiricidir.",
    ],
    ageNote: "Yalnızca 18+ ve bilinçli kullanım.",
  },
  th: {
    mainLines: [
      "นี่ไม่ใช่เกมหรือผลิตภัณฑ์ทางการเงิน",
      "ไม่ใช่การชวนให้เล่นพนันหรือไปคาสิโน",
      "คำแนะนำมีไว้เพื่อให้ข้อมูลเท่านั้น",
    ],
    ageNote: "สำหรับผู้มีอายุ 18+ และต้องใช้อย่างมีสติ",
  },
  vi: {
    mainLines: [
      "Đây không phải trò chơi hay sản phẩm tài chính.",
      "Không phải lời kêu gọi đặt cược hay đến sòng bạc.",
      "Các gợi ý chỉ mang tính thông tin.",
    ],
    ageNote: "Chỉ dành cho người từ 18 tuổi trở lên và sử dụng có ý thức.",
  },
  km: {
    mainLines: [
      "នេះមិនមែនជាហ្គេម ឬផលិតផលហិរញ្ញវត្ថុទេ។",
      "មិនមែនជាការអំពាវនាវឲ្យលេងភ្នាល់ ឬទៅកាស៊ីណូទេ។",
      "ការណែនាំមានតែដើម្បីផ្តល់ព័ត៌មានប៉ុណ្ណោះ។",
    ],
    ageNote: "សម្រាប់អ្នកអាយុ 18+ តែប៉ុណ្ណោះ ហើយត្រូវប្រើប្រាស់ដោយមានស្មារតី។",
  },
  ms: {
    mainLines: [
      "Ini bukan permainan atau produk kewangan.",
      "Bukan seruan untuk berjudi atau melawat kasino.",
      "Cadangan adalah untuk maklumat sahaja.",
    ],
    ageNote: "Hanya 18+ dan mesti digunakan secara sedar.",
  },
  tl: {
    mainLines: [
      "Hindi ito laro o produktong pinansyal.",
      "Hindi ito panawagan na magsugal o pumunta sa casino.",
      "Mga rekomendasyon ay para sa impormasyon lamang.",
    ],
    ageNote: "Para sa 18+ lamang at dapat gamitin nang may kamalayan.",
  },
  ar: {
    mainLines: [
      "هذه ليست لعبة ولا منتجًا ماليًا.",
      "ليست دعوة للمراهنة أو زيارة الكازينوهات.",
      "التوصيات لأغراض إعلامية فقط.",
    ],
    ageNote: "لمن هم 18+ فقط ويجب استخدامها بوعي.",
  },
};

const LEGAL_LINKS: Record<
  string,
  { privacy: string; terms: string; disclaimer: string; paymentRefunds: string; contacts: string }
> = {
  en: {
    privacy: "Privacy Policy",
    terms: "Public Offer & Terms",
    disclaimer: "Disclaimer",
    paymentRefunds: "Payment & refunds",
    contacts: "Contacts",
  },
  ru: {
    privacy: "Политика конфиденциальности",
    terms: "Публичная оферта и условия",
    disclaimer: "Отказ от ответственности",
    paymentRefunds: "Оплата и возврат",
    contacts: "Контакты",
  },
  es: {
    privacy: "Política de privacidad",
    terms: "Oferta pública y condiciones",
    disclaimer: "Aviso legal",
    paymentRefunds: "Pago y reembolsos",
    contacts: "Contacto",
  },
  fr: {
    privacy: "Politique de confidentialité",
    terms: "Offre publique et conditions",
    disclaimer: "Avertissement",
    paymentRefunds: "Paiement et remboursements",
    contacts: "Contact",
  },
  de: {
    privacy: "Datenschutzerklärung",
    terms: "Öffentliches Angebot & Bedingungen",
    disclaimer: "Haftungsausschluss",
    paymentRefunds: "Zahlung & Rückerstattung",
    contacts: "Kontakt",
  },
  pt: {
    privacy: "Política de privacidade",
    terms: "Oferta pública e termos",
    disclaimer: "Aviso legal",
    paymentRefunds: "Pagamento e reembolsos",
    contacts: "Contactos",
  },
  zh: {
    privacy: "隐私政策",
    terms: "公开要约与条款",
    disclaimer: "免责声明",
    paymentRefunds: "付款与退款",
    contacts: "联系我们",
  },
  id: {
    privacy: "Kebijakan privasi",
    terms: "Penawaran umum & syarat",
    disclaimer: "Penafian",
    paymentRefunds: "Pembayaran & pengembalian",
    contacts: "Kontak",
  },
  tr: {
    privacy: "Gizlilik politikası",
    terms: "Kamu teklifi ve şartlar",
    disclaimer: "Sorumluluk reddi",
    paymentRefunds: "Ödeme ve iadeler",
    contacts: "İletişim",
  },
  th: {
    privacy: "นโยบายความเป็นส่วนตัว",
    terms: "ข้อเสนอสาธารณะและเงื่อนไข",
    disclaimer: "ข้อจำกัดความรับผิดชอบ",
    paymentRefunds: "การชำระเงินและการคืนเงิน",
    contacts: "ติดต่อ",
  },
  vi: {
    privacy: "Chính sách bảo mật",
    terms: "Điều khoản & điều kiện",
    disclaimer: "Miễn trừ trách nhiệm",
    paymentRefunds: "Thanh toán & hoàn tiền",
    contacts: "Liên hệ",
  },
  km: {
    privacy: "គោលការណ៍ភាពឯកជន",
    terms: "លក្ខខណ្ឌ & ការផ្តល់ជូនសាធារណៈ",
    disclaimer: "ការបដិសេធទទួលខុសត្រូវ",
    paymentRefunds: "ការទូទាត់ & ការសងប្រាក់",
    contacts: "ទំនាក់ទំនង",
  },
  ms: {
    privacy: "Dasar Privasi",
    terms: "Tawaran Awam & Terma",
    disclaimer: "Penafian",
    paymentRefunds: "Bayaran & bayaran balik",
    contacts: "Hubungi",
  },
  tl: {
    privacy: "Patakaran sa Privacy",
    terms: "Pampublikong Alok at Mga Tuntunin",
    disclaimer: "Disclaimer",
    paymentRefunds: "Bayad at refund",
    contacts: "Makipag-ugnayan",
  },
  ar: {
    privacy: "سياسة الخصوصية",
    terms: "العرض العام والشروط",
    disclaimer: "إخلاء المسؤولية",
    paymentRefunds: "الدفع والاسترداد",
    contacts: "جهات الاتصال",
  },
};

export function SiteFooter() {
  const { language } = useI18n();
  const footerCopy = FOOTER_TEXT[language] ?? FOOTER_TEXT.en;
  const links = LEGAL_LINKS[language] ?? LEGAL_LINKS.en;

  return (
    <footer id="site-footer" className="mt-8 pb-8 pt-5">
      <div className="w-full pb-6" aria-hidden>
        <div className="home-gold-section-rule" />
      </div>
      <div className="max-w-5xl mx-auto space-y-4 px-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center sm:items-start gap-1.5" data-testid="footer-branding">
            <div className="flex items-center gap-3">
              <SiteLogo className="h-8 w-8" />
              <div>
                <span className="font-display text-sm font-semibold tracking-wider">
                  SpinStrategy
                </span>
                <span className="text-amber-500/60 text-[10px] uppercase tracking-widest ml-1.5">
                  PREMIUM
                </span>
              </div>
            </div>
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}`}
              className="text-xs casino-gold-text underline underline-offset-2 break-all"
            >
              {SITE_CONTACT_EMAIL}
            </a>
            <div className="w-full pt-2 sm:pt-2.5 flex justify-center sm:justify-start">
              <SocialMediaIconLinks size="sm" justify="start" className="gap-3.5" />
            </div>
          </div>
          <p className="text-center sm:text-right w-full sm:flex-1 sm:min-w-0 max-w-[min(100%,42rem)] sm:max-w-none">
            <span className="block space-y-1.5 text-left sm:ml-auto sm:max-w-2xl sm:text-right">
              {footerCopy.mainLines.map((line) => (
                <span
                  key={line}
                  className="block text-[10px] sm:text-[11px] md:text-xs font-description text-amber-500/60 tracking-normal leading-snug"
                >
                  {line}
                </span>
              ))}
              <span className="block text-[11px] sm:text-xs md:text-sm font-description text-amber-500/60 tracking-normal leading-snug">
                {footerCopy.ageNote}
              </span>
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 text-[11px] text-muted-foreground">
          <Link href="/contacts" onClick={scrollToTopAfterFooterNav}>
            <span className="font-description hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.contacts}
            </span>
          </Link>
          <span className="opacity-40">•</span>
          <Link href="/legal/privacy" onClick={scrollToTopAfterFooterNav}>
            <span className="font-description hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.privacy}
            </span>
          </Link>
          <span className="opacity-40">•</span>
          <Link href="/legal/terms" onClick={scrollToTopAfterFooterNav}>
            <span className="font-description hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.terms}
            </span>
          </Link>
          <span className="opacity-40">•</span>
          <Link href="/legal/disclaimer" onClick={scrollToTopAfterFooterNav}>
            <span className="font-description hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.disclaimer}
            </span>
          </Link>
          <span className="opacity-40">•</span>
          <Link href="/legal/payment-refunds" onClick={scrollToTopAfterFooterNav}>
            <span className="font-description hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.paymentRefunds}
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

