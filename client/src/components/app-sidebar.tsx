import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  Home, LayoutDashboard, Target, PlayCircle, Wallet,
  Settings, Users, UserPlus, LogOut, Shield, MessageSquare, ScrollText, BadgeDollarSign, Table2, Banknote,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SiteLogo } from "@/components/site-logo";
import { userSidebarFootnote } from "@/lib/user-sidebar-footnote";
import { navWarmHandlers } from "@/lib/route-prefetch";

export function AppSidebar() {
  const { user, isAdmin } = useAuth();
  const [location] = useLocation();
  const { toast } = useToast();
  const { t, language } = useI18n();

  const clientItems = [
    { title: t.nav.dashboard, url: "/dashboard", icon: LayoutDashboard },
    { title: t.nav.account, url: "/account", icon: Settings },
    { title: t.nav.strategies, url: "/strategies", icon: Target },
    { title: t.nav.play, url: "/play", icon: PlayCircle },
    { title: t.nav.topUp, url: "/payment", icon: Wallet },
  ];

  const adminItems = [
    { title: t.nav.strategies, url: "/admin/strategies", icon: Target },
    { title: t.nav.tables, url: "/admin/tables", icon: Table2 },
    { title: t.nav.users, url: "/admin/users", icon: Users },
    { title: t.nav.referrals, url: "/admin/referrals", icon: UserPlus },
    { title: t.nav.finances, url: "/admin/finances", icon: BadgeDollarSign },
    { title: t.nav.reviews, url: "/admin/reviews", icon: MessageSquare },
    { title: t.nav.settings, url: "/admin/settings", icon: Settings },
  ];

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
  const infoItems = [
    { title: info.howTo, url: "/how-to-play", icon: PlayCircle },
    { title: info.rules, url: "/rules", icon: ScrollText },
    { title: info.contacts, url: "/contacts", icon: MessageSquare },
  ];

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      window.location.href = "/";
    } catch (e) {
      toast({ title: t.nav.logOut, variant: "destructive" });
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:py-3">
        <Link href="/">
          <div
            className="flex items-center gap-2 cursor-pointer group-data-[collapsible=icon]:justify-center"
            data-testid="link-logo"
          >
            <SiteLogo className="h-8 w-8" />
            <div className="group-data-[collapsible=icon]:hidden">
              <span className="font-display font-bold text-base leading-tight block">SpinStrategy</span>
              <span className="text-amber-500/60 text-[10px] uppercase tracking-widest leading-tight block mt-0.5">PREMIUM</span>
            </div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/"}
                  tooltip={{ children: t.nav.home, className: "px-2 py-1 text-xs text-muted-foreground" }}
                  className="[&>span:last-child]:font-bold [&>span:last-child]:casino-gold-text [&>svg]:text-amber-400 [&>span:last-child]:hover:casino-gold-text [&>svg]:hover:text-amber-400"
                >
                  <Link href="/" data-testid="link-home" {...navWarmHandlers("/", language)}>
                    <Home className="h-4 w-4" />
                    <span>{t.nav.home}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/tariffs"}
                  tooltip={{ children: t.nav.tariffs, className: "px-2 py-1 text-xs text-muted-foreground" }}
                >
                  <Link href="/tariffs" data-testid="link-tariffs" {...navWarmHandlers("/tariffs", language)}>
                    <Banknote className="h-4 w-4" />
                    <span>{t.nav.tariffs}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {infoItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    tooltip={{ children: item.title, className: "px-2 py-1 text-xs text-muted-foreground" }}
                  >
                    <Link href={item.url} data-testid={`link-${item.url.slice(1)}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {user && (
          <SidebarGroup>
            <SidebarGroupLabel className="font-bold casino-gold-text">
              {t.nav.account}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {clientItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === item.url}
                      tooltip={{ children: item.title, className: "px-2 py-1 text-xs text-muted-foreground" }}
                    >
                      <Link
                        href={item.url}
                        data-testid={`link-${item.url.slice(1)}`}
                        {...navWarmHandlers(item.url, language)}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="font-bold casino-gold-text [&_svg]:text-amber-400">
              <div className="flex items-center gap-1">
                <Shield className="h-3 w-3 shrink-0" /> {t.nav.admin}
              </div>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === item.url}
                      tooltip={{ children: item.title, className: "px-2 py-1 text-xs text-muted-foreground" }}
                    >
                      <Link href={item.url} data-testid={`link-${item.url.replace("/", "").replace("/", "-")}`}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      {user && (
        <SidebarFooter className="p-4 group-data-[collapsible=icon]:hidden">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user.email ?? user.phone ?? ""}</p>
              <p className="text-xs text-amber-500/60">{userSidebarFootnote(user, t.adminUsers.telegramLoginById)}</p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
