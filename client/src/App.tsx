import { Switch, Route, useLocation } from "wouter";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteFooter } from "@/components/site-footer";
import { CookieConsent } from "@/components/cookie-consent";
import { MobileBottomNav } from "@/components/mobile-nav";
import { SupportFab } from "@/components/support-fab";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Loader2, Coins, CircleDot, LogOut } from "lucide-react";
import { Link } from "wouter";
import type { Wallet } from "@shared/schema";

import Home from "@/pages/home";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import StrategiesPage from "@/pages/strategies";
import PlayPage from "@/pages/play";
import TopupPage from "@/pages/topup";
import AccountPage from "@/pages/account";
import PrivacyPage from "@/pages/privacy";
import TermsPage from "@/pages/terms";
import DisclaimerPage from "@/pages/disclaimer";
import ContactsPage from "@/pages/contacts";
import RulesPage from "@/pages/rules";
import HowToPlayPage from "@/pages/how-to-play";
import AdminSettings from "@/pages/admin/settings";
import AdminStrategies from "@/pages/admin/strategies";
import AdminUsers from "@/pages/admin/users";
import AdminFinances from "@/pages/admin/finances";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: () => JSX.Element }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    navigate("/auth");
    return null;
  }

  return <Component />;
}

function AdminRoute({ component: Component }: { component: () => JSX.Element }) {
  const { isAdmin, isLoading } = useAuth();
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    navigate("/");
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/strategies">
        <ProtectedRoute component={StrategiesPage} />
      </Route>
      <Route path="/play">
        <ProtectedRoute component={PlayPage} />
      </Route>
      <Route path="/topup">
        <ProtectedRoute component={TopupPage} />
      </Route>
      <Route path="/account">
        <ProtectedRoute component={AccountPage} />
      </Route>
      <Route path="/how-to-play" component={HowToPlayPage} />
      <Route path="/legal/privacy" component={PrivacyPage} />
      <Route path="/legal/terms" component={TermsPage} />
      <Route path="/legal/disclaimer" component={DisclaimerPage} />
      <Route path="/contacts" component={ContactsPage} />
      <Route path="/rules" component={RulesPage} />
      <Route path="/admin/settings">
        <AdminRoute component={AdminSettings} />
      </Route>
      <Route path="/admin/strategies">
        <AdminRoute component={AdminStrategies} />
      </Route>
      <Route path="/admin/finances">
        <AdminRoute component={AdminFinances} />
      </Route>
      <Route path="/admin/users">
        <AdminRoute component={AdminUsers} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function MobileHeader() {
  const { user } = useAuth();
  const { t } = useI18n();

  const { data: wallet } = useQuery<Wallet>({
    queryKey: ["/api/wallet"],
    enabled: !!user,
  });

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      window.location.href = "/";
    } catch {
      window.location.href = "/";
    }
  };

  return (
    <header className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-md md:hidden" data-testid="mobile-header">
      <Link href="/">
        <div className="flex items-center gap-2" data-testid="mobile-logo">
          <div className="h-7 w-7 rounded-md bg-red-700 flex items-center justify-center">
            <CircleDot className="h-4 w-4 text-amber-400" />
          </div>
          <span className="font-display font-bold text-sm tracking-wide">RouletteStrat</span>
        </div>
      </Link>
      <div className="flex items-center gap-2">
        {user && wallet && (
          <Link href="/topup">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20" data-testid="mobile-balance">
              <Coins className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-semibold text-amber-400">{wallet.balanceUnits}</span>
            </div>
          </Link>
        )}
        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted/50"
            title={t.nav.logOut}
            data-testid="mobile-logout"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-xs font-medium hidden sm:inline">{t.nav.logOut}</span>
          </button>
        )}
        <LanguageSwitcher />
      </div>
    </header>
  );
}

function DesktopHeader() {
  return (
    <header className="hidden md:flex items-center justify-between gap-2 p-2 border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-sm" data-testid="desktop-header">
      <SidebarTrigger data-testid="button-sidebar-toggle" />
      <LanguageSwitcher />
    </header>
  );
}

function AppLayout() {
  const { user } = useAuth();

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <div className="hidden md:block">
          <AppSidebar />
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <MobileHeader />
          <DesktopHeader />
          <main className={`flex-1 overflow-y-auto ${user ? "pb-16 md:pb-0" : ""}`}>
            <Router />
            <SiteFooter />
          </main>
        </div>
      </div>
      {user && <MobileBottomNav />}
      <SupportFab />
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <TooltipProvider>
            <AuthProvider>
              <AppLayout />
              <CookieConsent />
            </AuthProvider>
            <Toaster />
          </TooltipProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
