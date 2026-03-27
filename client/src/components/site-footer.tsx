import { CircleDot } from "lucide-react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";
import { SITE_CONTACT_EMAIL } from "@shared/schema";

const FOOTER_TEXT: Record<string, string> = {
  en: "This is not a game or financial product and not a call to gamble or visit casinos. Recommendations are informational only. Gambling is 18+ and must be done responsibly.",
  ru: "Это не игра и не финансовый продукт, и не является призывом к ставкам или посещению казино. Рекомендации носят исключительно информационный характер. Азартные игры — только 18+ и должны быть осознанными.",
  es: "Esto no es un juego ni un producto financiero y no es un llamado a apostar ni a visitar casinos. Las recomendaciones son solo informativas. El juego es para mayores de 18 años y debe hacerse de forma responsable.",
  fr: "Ce n’est ni un jeu ni un produit financier et ne constitue pas un appel à parier ou à visiter des casinos. Les recommandations sont purement informatives. Les jeux d’argent sont réservés aux 18+ et doivent rester responsables.",
  de: "Dies ist weder ein Spiel noch ein Finanzprodukt und keine Aufforderung zum Spielen oder zum Besuch von Casinos. Die Empfehlungen dienen ausschließlich Informationszwecken. Glücksspiel ist ab 18+ und sollte verantwortungsvoll betrieben werden.",
  pt: "Isto não é um jogo nem um produto financeiro e não é um convite para apostar ou visitar casinos. As recomendações são apenas informativas. Jogos de azar são para maiores de 18 anos e devem ser praticados com responsabilidade.",
  zh: "本平台不是游戏或金融产品，也不是鼓励赌博或前往赌场。所有建议仅供参考。赌博仅限18岁以上且必须理性进行。",
  id: "Ini bukan permainan atau produk keuangan dan bukan ajakan untuk berjudi atau mengunjungi kasino. Rekomendasi hanya bersifat informasi. Perjudian hanya untuk 18+ dan harus dilakukan secara bertanggung jawab.",
};

const LEGAL_LINKS: Record<
  string,
  { privacy: string; terms: string; disclaimer: string; contacts: string }
> = {
  en: { privacy: "Privacy Policy", terms: "Public Offer & Terms", disclaimer: "Disclaimer", contacts: "Contacts" },
  ru: { privacy: "Политика конфиденциальности", terms: "Публичная оферта и условия", disclaimer: "Отказ от ответственности", contacts: "Контакты" },
  es: { privacy: "Política de privacidad", terms: "Oferta pública y condiciones", disclaimer: "Aviso legal", contacts: "Contacto" },
  fr: { privacy: "Politique de confidentialité", terms: "Offre publique et conditions", disclaimer: "Avertissement", contacts: "Contact" },
  de: { privacy: "Datenschutzerklärung", terms: "Öffentliches Angebot & Bedingungen", disclaimer: "Haftungsausschluss", contacts: "Kontakt" },
  pt: { privacy: "Política de privacidade", terms: "Oferta pública e termos", disclaimer: "Aviso legal", contacts: "Contactos" },
  zh: { privacy: "隐私政策", terms: "公开要约与条款", disclaimer: "免责声明", contacts: "联系我们" },
  id: { privacy: "Kebijakan privasi", terms: "Penawaran umum & syarat", disclaimer: "Penafian", contacts: "Kontak" },
};

export function SiteFooter() {
  const { language } = useI18n();
  const text = FOOTER_TEXT[language] ?? FOOTER_TEXT.en;
  const links = LEGAL_LINKS[language] ?? LEGAL_LINKS.en;

  return (
    <footer id="site-footer" className="py-8 px-4 border-t border-border/30 mt-8">
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center sm:items-start gap-1.5" data-testid="footer-branding">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-red-700 flex items-center justify-center">
                <CircleDot className="h-4 w-4 text-white" />
              </div>
              <div>
                <span className="font-display text-sm font-semibold tracking-wider">
                  SpinStrategy
                </span>
                <span className="text-amber-500/60 text-[10px] uppercase tracking-widest ml-1.5">
                  Premium
                </span>
              </div>
            </div>
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}`}
              className="text-xs text-muted-foreground hover:text-amber-500/90 underline underline-offset-2 break-all"
            >
              {SITE_CONTACT_EMAIL}
            </a>
          </div>
          <p className="text-xs tracking-wide text-center sm:text-right max-w-xl text-muted-foreground">
            <span className="inline-flex items-start gap-1.5 text-left sm:text-right">
              <span
                className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-amber-500/60 text-[9px] font-semibold text-amber-400"
                aria-hidden
              >
                !
              </span>
              <span>{text}</span>
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 text-[11px] text-muted-foreground">
          <Link href="/contacts">
            <span className="hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.contacts}
            </span>
          </Link>
          <span className="opacity-40">•</span>
          <Link href="/legal/privacy">
            <span className="hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.privacy}
            </span>
          </Link>
          <span className="opacity-40">•</span>
          <Link href="/legal/terms">
            <span className="hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.terms}
            </span>
          </Link>
          <span className="opacity-40">•</span>
          <Link href="/legal/disclaimer">
            <span className="hover:text-foreground underline underline-offset-2 cursor-pointer">
              {links.disclaimer}
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

