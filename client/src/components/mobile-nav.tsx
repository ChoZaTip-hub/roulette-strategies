import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Home, LayoutDashboard, Target, PlayCircle, Wallet,
  Settings, Users, UserPlus, Shield, Menu, MessageSquare, ScrollText, LogOut, BadgeDollarSign, Table2, Banknote,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { navWarmHandlers } from "@/lib/route-prefetch";
import { useToast } from "@/hooks/use-toast";

export function MobileHamburgerMenu() {
  const { user, isAdmin } = useAuth();
  const [location] = useLocation();
  const { t, language } = useI18n();
  const { toast } = useToast();

  const infoLabels: Record<string, { contacts: string; rules: string; howTo: string }> = {
    en: { contacts: "Contacts", rules: "Rules", howTo: "How to Use" },
    ru: { contacts: "Контакты", rules: "Правила", howTo: "Как пользоваться" },
    es: { contacts: "Contacto", rules: "Reglas", howTo: "Cómo usar" },
    fr: { contacts: "Contact", rules: "Règles", howTo: "Comment utiliser" },
    de: { contacts: "Kontakt", rules: "Regeln", howTo: "Wie man es nutzt" },
    pt: { contacts: "Contactos", rules: "Regras", howTo: "Como usar" },
    zh: { contacts: "联系我们", rules: "规则", howTo: "如何使用" },
    id: { contacts: "Kontak", rules: "Aturan", howTo: "Cara menggunakan" },
    tr: { contacts: "İletişim", rules: "Kurallar", howTo: "Nasıl kullanılır" },
    th: { contacts: "ติดต่อ", rules: "กฎ", howTo: "วิธีใช้งาน" },
    vi: { contacts: "Liên hệ", rules: "Quy tắc", howTo: "Cách sử dụng" },
    km: { contacts: "ទំនាក់ទំនង", rules: "ច្បាប់", howTo: "របៀបប្រើ" },
    ms: { contacts: "Hubungi", rules: "Peraturan", howTo: "Cara guna" },
    tl: { contacts: "Makipag-ugnayan", rules: "Mga Panuntunan", howTo: "Paano gamitin" },
    ar: { contacts: "جهات الاتصال", rules: "القواعد", howTo: "كيفية الاستخدام" },
  };
  const info = infoLabels[language ?? "en"] ?? infoLabels.en;
  const menuLabelByLang: Record<string, string> = {
    en: "Menu",
    ru: "Меню",
    es: "Menú",
    fr: "Menu",
    de: "Menü",
    pt: "Menu",
    zh: "菜单",
    id: "Menu",
    tr: "Menü",
    th: "เมนู",
    vi: "Menu",
    km: "ម៉ឺនុយ",
    ms: "Menu",
    tl: "Menu",
    ar: "القائمة",
  };
  const openMenuByLang: Record<string, string> = {
    en: "Open menu",
    ru: "Открыть меню",
    es: "Abrir menú",
    fr: "Ouvrir le menu",
    de: "Menü öffnen",
    pt: "Abrir menu",
    zh: "打开菜单",
    id: "Buka menu",
    tr: "Menüyü aç",
    th: "เปิดเมนู",
    vi: "Mở menu",
    km: "បើកម៉ឺនុយ",
    ms: "Buka menu",
    tl: "Buksan ang menu",
    ar: "فتح القائمة",
  };
  const menuLabel = menuLabelByLang[language ?? "en"] ?? menuLabelByLang.en;
  const openMenuLabel = openMenuByLang[language ?? "en"] ?? openMenuByLang.en;

  const guestItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: t.nav.tariffs, url: "/tariffs", icon: Banknote },
    { title: info.howTo, url: "/how-to-play", icon: PlayCircle },
    { title: info.rules, url: "/rules", icon: ScrollText },
    { title: info.contacts, url: "/contacts", icon: MessageSquare },
    { title: t.auth.signIn, url: "/auth", icon: Settings },
  ];

  const clientItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: t.nav.tariffs, url: "/tariffs", icon: Banknote },
    { title: t.nav.dashboard, url: "/dashboard", icon: LayoutDashboard },
    { title: t.nav.account, url: "/account", icon: Settings },
    { title: t.nav.strategies, url: "/strategies", icon: Target },
    { title: t.nav.topUp, url: "/payment", icon: Wallet },
    { title: info.howTo, url: "/how-to-play", icon: PlayCircle },
    { title: info.rules, url: "/rules", icon: ScrollText },
    { title: info.contacts, url: "/contacts", icon: MessageSquare },
  ];

  const adminItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: t.nav.tariffs, url: "/tariffs", icon: Banknote },
    { title: t.nav.strategies, url: "/admin/strategies", icon: Target },
    { title: t.nav.tables, url: "/admin/tables", icon: Table2 },
    { title: t.nav.users, url: "/admin/users", icon: Users },
    { title: t.nav.referrals, url: "/admin/referrals", icon: UserPlus },
    { title: t.nav.finances, url: "/admin/finances", icon: BadgeDollarSign },
    { title: t.nav.reviews, url: "/admin/reviews", icon: MessageSquare },
    { title: t.nav.settings, url: "/admin/settings", icon: Settings },
  ];
  const adminAccountItems = clientItems.filter(
    (item) => !adminItems.some((adminItem) => adminItem.url === item.url),
  );

  const items = !user ? guestItems : isAdmin ? adminItems : clientItems;

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      window.location.href = "/";
    } catch {
      toast({ title: t.nav.logOut, variant: "destructive" });
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 border-border/70 bg-card/80 hover:bg-muted/70"
          data-testid="button-mobile-hamburger"
          aria-label={openMenuLabel}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[86vw] max-w-sm p-4 overflow-y-auto">
        <SheetHeader className="mb-2">
          <SheetTitle className="flex items-center gap-2 text-sm font-description font-bold tracking-wider uppercase casino-gold-text [&_svg]:text-amber-400">
            {isAdmin ? <Shield className="h-4 w-4 shrink-0" /> : null}
            {isAdmin ? `${t.nav.admin} ${menuLabel}` : menuLabel}
          </SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-1">
          {items.map((item) => {
            const isActive = location === item.url;
            return (
              <SheetClose asChild key={item.url}>
                <Link href={item.url} {...navWarmHandlers(item.url, language)}>
                  <button
                    type="button"
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-normal font-description tracking-wider uppercase transition-colors ${
                      isActive
                        ? "bg-amber-500/10 text-foreground hover:bg-amber-500/15"
                        : "text-foreground hover:bg-muted/60 hover:text-foreground"
                    }`}
                    data-testid={`mobile-menu-${item.url.replace(/\//g, "-") || "home"}`}
                  >
                    <item.icon className={`h-4 w-4 shrink-0 ${isActive ? "text-amber-400" : ""}`} />
                    <span className={isActive ? "font-display font-bold casino-gold-text" : ""}>{item.title}</span>
                  </button>
                </Link>
              </SheetClose>
            );
          })}
          {user && isAdmin ? (
            <>
              <div className="px-3 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wide casino-gold-text">
                {t.nav.account}
              </div>
              {adminAccountItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SheetClose asChild key={`admin-client-${item.url}`}>
                    <Link href={item.url}>
                      <button
                        type="button"
                        className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-normal font-description tracking-wider uppercase transition-colors ${
                          isActive
                            ? "bg-amber-500/10 text-foreground hover:bg-amber-500/15"
                            : "text-foreground hover:bg-muted/60 hover:text-foreground"
                        }`}
                        data-testid={`mobile-menu-admin-client-${item.url.replace(/\//g, "-") || "home"}`}
                      >
                        <item.icon className={`h-4 w-4 shrink-0 ${isActive ? "text-amber-400" : ""}`} />
                        <span className={isActive ? "font-display font-bold casino-gold-text" : ""}>{item.title}</span>
                      </button>
                    </Link>
                  </SheetClose>
                );
              })}
            </>
          ) : null}
          {user && !isAdmin ? (
            <SheetClose asChild>
              <Link href="/play" {...navWarmHandlers("/play", language)}>
                <Button
                  variant="default"
                  className="mt-2 w-full min-h-10 h-auto justify-start gap-3 px-3 py-2.5 text-[0.9375rem] font-semibold"
                  data-testid="mobile-menu-play-cta"
                >
                  <PlayCircle className="h-4.5 w-4.5 shrink-0" />
                  {t.nav.play}
                </Button>
              </Link>
            </SheetClose>
          ) : null}
        </div>

        {user ? (
          <div className="mt-4 border-t border-border/60 pt-4">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
              onClick={handleLogout}
              data-testid="button-mobile-logout"
            >
              <LogOut className="h-4 w-4" />
              {t.nav.logOut}
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
