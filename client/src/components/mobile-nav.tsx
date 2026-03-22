import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Home, LayoutDashboard, Target, PlayCircle, Wallet,
  Settings, Users, Shield, Menu, MessageSquare, ScrollText, LogOut, BadgeDollarSign,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function MobileHamburgerMenu() {
  const { user, isAdmin } = useAuth();
  const [location] = useLocation();
  const { t, language } = useI18n();
  const { toast } = useToast();

  const infoLabels: Record<string, { contacts: string; rules: string; howTo: string }> = {
    en: { contacts: "Contacts", rules: "Rules", howTo: "How to Play" },
    ru: { contacts: "Контакты", rules: "Правила", howTo: "Как играть" },
    es: { contacts: "Contacto", rules: "Reglas", howTo: "Cómo jugar" },
    fr: { contacts: "Contact", rules: "Règles", howTo: "Comment jouer" },
    de: { contacts: "Kontakt", rules: "Regeln", howTo: "Wie man spielt" },
    pt: { contacts: "Contactos", rules: "Regras", howTo: "Como jogar" },
    zh: { contacts: "联系我们", rules: "规则", howTo: "如何开始玩" },
    id: { contacts: "Kontak", rules: "Aturan", howTo: "Cara bermain" },
  };
  const info = infoLabels[language ?? "en"] ?? infoLabels.en;

  const guestItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: info.howTo, url: "/how-to-play", icon: PlayCircle },
    { title: info.rules, url: "/rules", icon: ScrollText },
    { title: info.contacts, url: "/contacts", icon: MessageSquare },
    { title: t.auth.signIn, url: "/auth", icon: Settings },
  ];

  const clientItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: t.nav.dashboard, url: "/dashboard", icon: LayoutDashboard },
    { title: t.nav.account, url: "/account", icon: Settings },
    { title: t.nav.strategies, url: "/strategies", icon: Target },
    { title: t.nav.play, url: "/play", icon: PlayCircle },
    { title: t.nav.topUp, url: "/topup", icon: Wallet },
    { title: info.howTo, url: "/how-to-play", icon: PlayCircle },
    { title: info.rules, url: "/rules", icon: ScrollText },
    { title: info.contacts, url: "/contacts", icon: MessageSquare },
  ];

  const adminItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: t.nav.settings, url: "/admin/settings", icon: Settings },
    { title: t.nav.strategies, url: "/admin/strategies", icon: Target },
    { title: t.nav.finances, url: "/admin/finances", icon: BadgeDollarSign },
    { title: t.nav.users, url: "/admin/users", icon: Users },
    { title: t.nav.play, url: "/play", icon: PlayCircle },
    { title: info.howTo, url: "/how-to-play", icon: PlayCircle },
    { title: info.rules, url: "/rules", icon: ScrollText },
    { title: info.contacts, url: "/contacts", icon: MessageSquare },
  ];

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
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[86vw] max-w-sm p-4">
        <SheetHeader className="mb-2">
          <SheetTitle className="flex items-center gap-2">
            {isAdmin ? <Shield className="h-4 w-4 text-amber-500" /> : null}
            {isAdmin ? `${t.nav.admin} Menu` : "Menu"}
          </SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-1">
          {items.map((item) => {
            const isActive = location === item.url;
            return (
              <SheetClose asChild key={item.url}>
                <Link href={item.url}>
                  <button
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                      isActive
                        ? "bg-amber-500/10 text-amber-500"
                        : "text-foreground hover:bg-muted/60"
                    }`}
                    data-testid={`mobile-menu-${item.url.replace(/\//g, "-") || "home"}`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{item.title}</span>
                  </button>
                </Link>
              </SheetClose>
            );
          })}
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
