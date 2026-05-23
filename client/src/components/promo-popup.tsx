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
import { markPromoTopupAfterAuth, PROMO_AUTH_REGISTER_HREF } from "@/lib/promo-topup";

type PromoPopupConfig = {
  enabled: boolean;
  delaySeconds: number;
  bonusPercent: number;
};

export function PromoPopup() {
  const { t } = useI18n();
  const pp = t.promoPopup;
  const [pathname] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [open, setOpen] = useState(false);

  const isMiniApp = pathname.startsWith("/mini-app");
  const isAuthPage = pathname.startsWith("/auth");
  const showToGuest = !authLoading && !isAuthenticated;

  const { data: config } = useQuery<PromoPopupConfig>({
    queryKey: ["/api/billing/promo-popup"],
    staleTime: 60_000,
  });

  const bonusPercent = config?.bonusPercent ?? 100;

  const message = useMemo(
    () => pp.message.replace("{percent}", String(bonusPercent)),
    [pp.message, bonusPercent],
  );

  useEffect(() => {
    if (!showToGuest) setOpen(false);
  }, [showToGuest]);

  useEffect(() => {
    if (!showToGuest) return;
    if (isMiniApp || isAuthPage) return;
    if (!config?.enabled) return;

    const delayMs = Math.max(0, (config.delaySeconds ?? 3) * 1000);
    const timer = window.setTimeout(() => setOpen(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [showToGuest, config?.enabled, config?.delaySeconds, isMiniApp, isAuthPage]);

  const closePopup = () => setOpen(false);

  const onCtaClick = () => {
    markPromoTopupAfterAuth();
    closePopup();
  };

  if (!config?.enabled || isMiniApp || !showToGuest) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : closePopup())}>
      <DialogContent className="max-w-[min(98vw,900px)] p-0 overflow-hidden border-amber-500/25 bg-zinc-950 gap-0 [&>button]:hidden">
        <DialogTitle className="sr-only">{pp.title}</DialogTitle>
        <DialogDescription className="sr-only">{message}</DialogDescription>

        <div className="relative aspect-[16/9] w-full min-h-[min(52vh,520px)] sm:min-h-[min(58vh,600px)]">
          <img
            src="/images/promo-banner.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/55 to-black/25 pointer-events-none" />

          <img
            src="/images/promo-logo.png"
            alt=""
            className="absolute left-3 top-3 sm:left-5 sm:top-5 h-10 w-10 sm:h-12 sm:w-12 rounded-lg object-cover ring-2 ring-amber-500/50 shadow-lg z-[60] pointer-events-none"
          />

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              closePopup();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute right-2 top-2 sm:right-3 sm:top-3 z-[70] flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-black/55 text-white shadow-lg ring-1 ring-white/25 touch-manipulation active:bg-black/75"
            aria-label={pp.close}
          >
            <X className="h-6 w-6 sm:h-5 sm:w-5" strokeWidth={2.5} />
          </button>

          <div className="absolute inset-0 z-[40] flex items-center justify-center p-4 sm:p-8 pointer-events-none">
            <div className="pointer-events-auto w-full max-w-[min(94vw,520px)] sm:max-w-[560px] rounded-2xl border border-white/20 bg-black/30 backdrop-blur-sm px-5 py-5 sm:px-8 sm:py-7 shadow-2xl space-y-4 sm:space-y-5 text-center">
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-amber-400/95 font-semibold">
                {pp.badge}
              </p>
              <p className="text-base sm:text-xl md:text-2xl font-display font-bold leading-snug text-white uppercase tracking-wide">
                {message}
              </p>
              <Button
                className="w-full casino-gold-bg text-white font-bold uppercase tracking-wider text-sm sm:text-base hover:opacity-90 h-11 sm:h-12"
                asChild
                onClick={onCtaClick}
              >
                <Link href={PROMO_AUTH_REGISTER_HREF}>{pp.cta}</Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
