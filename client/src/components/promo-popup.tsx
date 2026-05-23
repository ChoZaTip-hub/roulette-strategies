import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const DISMISS_KEY = "roulettestrat_promo_popup_dismissed_v1";

type PromoPopupConfig = {
  enabled: boolean;
  delaySeconds: number;
  bonusPercent: number;
};

type PromoTopupAccount = {
  promoTopupCode: string;
  paymentPath: string;
  eligible: boolean;
  bonusGranted: boolean;
  bonusPercent: number;
};

export function PromoPopup() {
  const { t } = useI18n();
  const pp = t.promoPopup;
  const [pathname] = useLocation();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  const isMiniApp = pathname.startsWith("/mini-app");
  const isAuthPage = pathname.startsWith("/auth");

  const { data: config } = useQuery<PromoPopupConfig>({
    queryKey: ["/api/billing/promo-popup"],
    staleTime: 60_000,
  });

  const { data: accountPromo } = useQuery<PromoTopupAccount>({
    queryKey: ["/api/account/promo-topup"],
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  const bonusPercent = config?.bonusPercent ?? accountPromo?.bonusPercent ?? 100;

  const message = useMemo(
    () => pp.message.replace("{percent}", String(bonusPercent)),
    [pp.message, bonusPercent],
  );

  const paymentHref = isAuthenticated
    ? (accountPromo?.paymentPath ?? "/payment")
    : "/auth";

  useEffect(() => {
    if (isMiniApp || isAuthPage) return;
    if (!config?.enabled) return;
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      /* ignore */
    }

    const delayMs = Math.max(0, (config.delaySeconds ?? 3) * 1000);
    const timer = window.setTimeout(() => setOpen(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [config?.enabled, config?.delaySeconds, isMiniApp, isAuthPage]);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  if (!config?.enabled || isMiniApp) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : dismiss())}>
      <DialogContent className="max-w-[min(92vw,520px)] p-0 overflow-hidden border-amber-500/25 bg-zinc-950 gap-0">
        <DialogTitle className="sr-only">{pp.title}</DialogTitle>
        <DialogDescription className="sr-only">{message}</DialogDescription>

        <div className="relative aspect-[16/10] w-full min-h-[220px] sm:min-h-[260px]">
          <img
            src="/images/promo-banner.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/55 to-black/25" />

          <img
            src="/images/promo-logo.png"
            alt=""
            className="absolute left-3 top-3 sm:left-4 sm:top-4 h-11 w-11 sm:h-14 sm:w-14 rounded-xl object-cover ring-2 ring-amber-500/50 shadow-lg z-10"
          />

          <button
            type="button"
            onClick={dismiss}
            className="absolute right-2 top-2 z-20 rounded-full p-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label={pp.close}
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute inset-0 z-10 flex flex-col justify-end p-4 sm:p-5 max-w-[88%] sm:max-w-[75%]">
            <div className="rounded-xl border border-white/10 bg-black/45 backdrop-blur-md px-4 py-3.5 sm:px-5 sm:py-4 shadow-xl space-y-3">
              <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-amber-400/90 font-medium">
                {pp.badge}
              </p>
              <p className="text-base sm:text-lg font-display font-semibold leading-snug text-white">
                {message}
              </p>
              {isAuthenticated && accountPromo?.promoTopupCode ? (
                <p className="text-[11px] sm:text-xs text-white/60 font-mono tracking-wide">
                  {pp.yourCode}: {accountPromo.promoTopupCode}
                </p>
              ) : null}
              <Button
                className="w-full casino-gold-bg text-black font-semibold hover:opacity-90"
                asChild
                onClick={dismiss}
              >
                <Link href={paymentHref}>{pp.cta}</Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
