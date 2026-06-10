import { Switch, Route, useLocation } from "wouter";
import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteFooter } from "@/components/site-footer";
import { CookieConsent } from "@/components/cookie-consent";
import { PromoPopup } from "@/components/promo-popup";
import { MobileHamburgerMenu } from "@/components/mobile-nav";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/language-switcher";
import { TidioChat } from "@/components/tidio-chat";
import { Loader2, Coins } from "lucide-react";
import { SiteLogo } from "@/components/site-logo";
import { Link } from "wouter";
import type { Wallet } from "@shared/schema";

import { DeferredAnalytics } from "@/components/deferred-analytics";
import { lazyWithReload } from "@/lib/lazy-with-reload";

const Home = lazy(() => import("@/pages/home"));
const AuthPage = lazy(() => import("@/pages/auth"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const StrategiesPage = lazy(lazyWithReload(() => import("@/pages/strategies")));
const PlayPage = lazy(() => import("@/pages/play"));
const TopupPage = lazy(() => import("@/pages/topup"));
const PaymentCheckoutPage = lazy(() => import("@/pages/payment-checkout"));
const PaymentFreeflowPage = lazy(() => import("@/pages/payment-freeflow"));
const PaymentCryptoResultPage = lazy(() => import("@/pages/payment-crypto-result"));
const TopupResultPage = lazy(() => import("@/pages/topup-result"));
const WelcomePage = lazy(() => import("@/pages/welcome"));
const AccountPage = lazy(() => import("@/pages/account"));
const PrivacyPage = lazy(() => import("@/pages/privacy"));
const TermsPage = lazy(() => import("@/pages/terms"));
const DisclaimerPage = lazy(() => import("@/pages/disclaimer"));
const ContactsPage = lazy(() => import("@/pages/contacts"));
const RulesPage = lazy(() => import("@/pages/rules"));
const PaymentRefundsPage = lazy(() => import("@/pages/payment-refunds"));
const HowToPlayPage = lazy(() => import("@/pages/how-to-play"));
const TariffsPage = lazy(() => import("@/pages/tariffs"));
const AdminSettings = lazy(() => import("@/pages/admin/settings"));
const AdminStrategies = lazy(() => import("@/pages/admin/strategies"));
const AdminTables = lazy(() => import("@/pages/admin/tables"));
const AdminUsers = lazy(() => import("@/pages/admin/users"));
const AdminReferrals = lazy(() => import("@/pages/admin/referrals"));
const AdminFinances = lazy(() => import("@/pages/admin/finances"));
const AdminReviews = lazy(() => import("@/pages/admin/reviews"));
const NotFound = lazy(() => import("@/pages/not-found"));
const TelegramMiniAppPage = lazy(() => import("@/pages/telegram-mini-app"));

function PageRouteFallback() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]" aria-busy="true">
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: ComponentType }) {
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

function AdminRoute({ component: Component }: { component: ComponentType }) {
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

function ScrollToTop() {
  const [pathname] = useLocation();

  useEffect(() => {
    const main = document.querySelector("main.app-scroll");
    if (main instanceof HTMLElement) {
      main.scrollTo(0, 0);
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function Router() {
  const [, navigate] = useLocation();

  useEffect(() => {
    if (window.location.pathname === "/topup" || window.location.pathname === "/topup/") {
      navigate("/payment", { replace: true });
    }
  }, [navigate]);

  return (
    <Suspense fallback={<PageRouteFallback />}>
      <ScrollToTop />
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
      <Route path="/payment/freeflow">
        <ProtectedRoute component={PaymentFreeflowPage} />
      </Route>
      <Route path="/payment/crypto/result">
        <ProtectedRoute component={PaymentCryptoResultPage} />
      </Route>
      <Route path="/topup/success">
        <TopupResultPage status="success" />
      </Route>
      <Route path="/topup/failed">
        <TopupResultPage status="failed" />
      </Route>
      <Route path="/welcome">
        <ProtectedRoute component={WelcomePage} />
      </Route>
      <Route path="/account">
        <ProtectedRoute component={AccountPage} />
      </Route>
      <Route path="/how-to-play" component={HowToPlayPage} />
      <Route path="/tariffs" component={TariffsPage} />
      <Route path="/legal/privacy" component={PrivacyPage} />
      <Route path="/legal/terms" component={TermsPage} />
      <Route path="/legal/disclaimer" component={DisclaimerPage} />
      <Route path="/legal/payment-refunds" component={PaymentRefundsPage} />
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
      <Route path="/admin/referrals">
        <AdminRoute component={AdminReferrals} />
      </Route>
      <Route path="/admin/reviews">
        <AdminRoute component={AdminReviews} />
      </Route>
      <Route component={NotFound} />
    </Switch>
    </Suspense>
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
          <SiteLogo className="h-7 w-7" />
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
    <header className="hidden lg:flex items-center justify-between gap-2 p-2 border-b border-border/50 sticky top-0 z-50 bg-background/95 backdrop-blur-xs" data-testid="desktop-header">
      <SidebarTrigger
        className="h-9 w-9 [&_svg]:size-5"
        data-testid="button-sidebar-toggle"
      />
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
      <div className="flex w-full min-h-dvh lg:h-dvh lg:min-h-0 lg:max-h-dvh lg:overflow-hidden">
        <div className="hidden lg:block">
          <AppSidebar />
        </div>
        <div className="flex flex-col flex-1 min-w-0 lg:min-h-0 lg:overflow-hidden">
          <MobileHeader />
          <DesktopHeader />
          <main className="app-scroll relative z-1 flex-1 lg:min-h-0 lg:overflow-y-auto">
            <Router />
            <SiteFooter />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  const [path] = useLocation();
  const isTelegramMiniApp = path === "/mini-app" || path.startsWith("/mini-app/");

  if (isTelegramMiniApp) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <I18nProvider>
            <TooltipProvider>
              <AuthProvider>
                <Suspense fallback={<PageRouteFallback />}>
                  <TelegramMiniAppPage />
                </Suspense>
              </AuthProvider>
              <Toaster />
            </TooltipProvider>
          </I18nProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <TooltipProvider>
            <AuthProvider>
              <AppLayout />
              <DeferredAnalytics />
              <TidioChat />
              <CookieConsent />
              <PromoPopup />
            </AuthProvider>
            <Toaster />
          </TooltipProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
