import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  Home, LayoutDashboard, Target, PlayCircle, Wallet,
  Settings, Users, Shield,
} from "lucide-react";

export function MobileBottomNav() {
  const { user, isAdmin } = useAuth();
  const [location] = useLocation();
  const { t } = useI18n();

  const clientItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: t.nav.dashboard, url: "/dashboard", icon: LayoutDashboard },
    { title: t.nav.account, url: "/account", icon: Settings },
    { title: t.nav.play, url: "/play", icon: PlayCircle },
    { title: t.nav.strategies, url: "/strategies", icon: Target },
    { title: t.nav.topUp, url: "/topup", icon: Wallet },
  ];

  const adminItems = [
    { title: t.nav.home, url: "/", icon: Home },
    { title: t.nav.settings, url: "/admin/settings", icon: Settings },
    { title: t.nav.strategies, url: "/admin/strategies", icon: Target },
    { title: t.nav.users, url: "/admin/users", icon: Users },
    { title: t.nav.play, url: "/play", icon: PlayCircle },
  ];

  const items = isAdmin ? adminItems : clientItems;

  if (!user) {
    return null;
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-border/60 bg-background/95 backdrop-blur-md"
      data-testid="mobile-bottom-nav"
    >
      <div className="flex items-stretch justify-around gap-1">
        {items.map((item) => {
          const isActive = location === item.url;
          return (
            <Link key={item.url} href={item.url}>
              <button
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-[4rem] transition-colors ${
                  isActive
                    ? "text-amber-500"
                    : "text-muted-foreground"
                }`}
                data-testid={`mobile-nav-${item.url.replace(/\//g, "").replace(/\//g, "-") || "home"}`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? "text-amber-500" : ""}`} />
                <span className="text-[10px] font-medium leading-tight truncate max-w-[4rem]">
                  {item.title}
                </span>
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-amber-500" />
                )}
              </button>
            </Link>
          );
        })}
      </div>
      {isAdmin && (
        <div className="absolute -top-6 left-2">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-t-md bg-amber-500/10 border border-b-0 border-amber-500/20 text-amber-500 text-[9px] font-medium tracking-wider uppercase">
            <Shield className="h-2.5 w-2.5" />
            {t.nav.admin}
          </div>
        </div>
      )}
    </nav>
  );
}
