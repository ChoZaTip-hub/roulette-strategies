import { useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { parseAuthNextParam } from "@/lib/promo-topup";
import { trackSignupConversion } from "@/lib/signup-conversion";
import { loadGtagScript } from "@/lib/gtag";

export default function WelcomePage() {
  const { t } = useI18n();
  const [loc, navigate] = useLocation();

  const continuePath = useMemo(() => {
    if (typeof window === "undefined") return "/dashboard";
    return parseAuthNextParam(window.location.search) ?? "/dashboard";
  }, [loc]);

  const isRegistrationLanding = useMemo(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("registered") === "1";
  }, [loc]);

  useEffect(() => {
    if (!isRegistrationLanding) return;
    loadGtagScript();
    trackSignupConversion("welcome_page");
  }, [isRegistrationLanding]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-600/15">
            <CheckCircle2 className="h-7 w-7 text-green-600" aria-hidden />
          </div>
          <CardTitle className="text-xl font-display tracking-wide">{t.welcome.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground leading-relaxed">{t.welcome.subtitle}</p>
          <Button type="button" className="w-full" onClick={() => navigate(continuePath)} data-testid="button-welcome-continue">
            {t.welcome.continue}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
