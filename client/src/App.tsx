import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteFooter } from "@/components/site-footer";
import { CookieConsent } from "@/components/cookie-consent";
import { MobileHamburgerMenu } from "@/components/mobile-nav";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/language-switcher";
import { TidioChat } from "@/components/tidio-chat";
import { Loader2, Coins, CircleDot } from "lucide-react";
import { Link } from "wouter";
import type { Wallet } from "@shared/schema";

import Home from "@/pages/home";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import StrategiesPage from "@/pages/strategies";
import PlayPage from "@/pages/play";
import TopupPage from "@/pages/topup";
import PaymentCheckoutPage from "@/pages/payment-checkout";
import PaymentCryptoResultPage from "@/pages/payment-crypto-result";
import AccountPage from "@/pages/account";
import PrivacyPage from "@/pages/privacy";
import TermsPage from "@/pages/terms";
import DisclaimerPage from "@/pages/disclaimer";
import ContactsPage from "@/pages/contacts";
import RulesPage from "@/pages/rules";
import HowToPlayPage from "@/pages/how-to-play";
import AdminSettings from "@/pages/admin/settings";
import AdminStrategies from "@/pages/admin/strategies";
import AdminTables from "@/pages/admin/tables";
import AdminUsers from "@/pages/admin/users";
import AdminFinances from "@/pages/admin/finances";
import NotFound from "@/pages/not-found";

const TIDIO_PUBLIC_KEY = "htylklymlb1yt5k2pvyyaxlqtx1tv0fo";

function TidioWidgetManager() {
  const { language } = useI18n();

  useEffect(() => {
    const scriptSrc = `https://code.tidio.co/${TIDIO_PUBLIC_KEY}.js`;

    // Tidio reads this value before boot; reload widget on language changes.
    (document as Document & { tidioChatLang?: string }).tidioChatLang = language;

    const removeExistingTidio = () => {
      const existingScript = document.querySelector(`script[src="${scriptSrc}"]`);
      existingScript?.remove();

      document
        .querySelectorAll(
          'iframe[src*="tidio"], iframe[id*="tidio"], [id*="tidio-chat"], [class*="tidio-chat"], [class*="tidio"]',
        )
        .forEach((el) => {
          if (el instanceof HTMLElement && el.id !== "root") el.remove();
        });

      delete (window as Window & { tidioChatApi?: unknown }).tidioChatApi;
    };

    removeExistingTidio();

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Keep widget across route changes; it reloads only on language updates/unmount.
    };
  }, [language]);

  return null;
}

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
  const [, navigate] = useLocation();

  useEffect(() => {
    if (window.location.pathname === "/topup" || window.location.pathname === "/topup/") {
      navigate("/payment", { replace: true });
    }
  }, [navigate]);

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
      <Route path="/payment">
        <ProtectedRoute component={TopupPage} />
      </Route>
      <Route path="/payment/checkout">
        <ProtectedRoute component={PaymentCheckoutPage} />
      </Route>
      <Route path="/payment/crypto/result">
        <ProtectedRoute component={PaymentCryptoResultPage} />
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
      <Route path="/admin/tables">
        <AdminRoute component={AdminTables} />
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

  const { data: wallet } = useQuery<Wallet>({
    queryKey: ["/api/wallet"],
    enabled: !!user,
  });

  return (
    <header className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-md lg:hidden" data-testid="mobile-header">
      <Link href="/">
        <div className="flex items-center gap-2" data-testid="mobile-logo">
          <div className="h-7 w-7 rounded-md bg-red-700 flex items-center justify-center shrink-0">
            <CircleDot className="h-4 w-4 text-amber-400" />
          </div>
          <div className="min-w-0 flex flex-col leading-tight">
            <span className="font-display font-bold text-sm tracking-wide truncate">SpinStrategy</span>
            <span className="text-amber-500/60 text-[10px] uppercase tracking-widest truncate">PREMIUM</span>
          </div>
        </div>
      </Link>
      <div className="flex items-center gap-2">
        {user && wallet && (
          <Link href="/payment">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20" data-testid="mobile-balance">
              <Coins className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-semibold text-amber-400">{wallet.balanceUnits}</span>
            </div>
          </Link>
        )}
        <LanguageSwitcher />
        <MobileHamburgerMenu />
      </div>
    </header>
  );
}

function DesktopHeader() {
  return (
    <header className="hidden lg:flex items-center justify-between gap-2 p-2 border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-sm" data-testid="desktop-header">
      <SidebarTrigger data-testid="button-sidebar-toggle" />
      <LanguageSwitcher />
    </header>
  );
}

function AppLayout() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-[100dvh] min-h-[100dvh] w-full">
        <div className="hidden lg:block">
          <AppSidebar />
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <MobileHeader />
          <DesktopHeader />
          <main className="app-scroll relative z-[1] flex-1 overflow-y-auto">
            <Router />
            <SiteFooter />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <TidioWidgetManager />
          <TooltipProvider>
            <AuthProvider>
              <AppLayout />
              <TidioChat />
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
