import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { CircleAlert, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ensurePromoOfferEndsAt,
  ensureWelcomeBonusCodeForGuest,
  formatPromoCountdown,
  markPromoTopupAfterAuth,
  PROMO_AUTH_REGISTER_HREF,
} from "@/lib/promo-topup";

type PromoPopupConfig = {
  enabled: boolean;
  delaySeconds: number;
  bonusPercent: number;
};

type BillingMinUnits = {
  minUnitsPurchaseCard: number;
  minUnitsPurchaseCrypto: number;
};

export function PromoPopup() {
  const { t } = useI18n();
  const pp = t.promoPopup;
  const [pathname, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [open, setOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [countdown, setCountdown] = useState("24:00:00");

  const isMiniApp = pathname.startsWith("/mini-app");
  const isAuthPage = pathname.startsWith("/auth");
  const showToGuest = !authLoading && !isAuthenticated;

  const { data: config } = useQuery<PromoPopupConfig>({
    queryKey: ["/api/billing/promo-popup"],
    staleTime: 60_000,
  });

  const { data: minUnits } = useQuery<BillingMinUnits>({
    queryKey: ["/api/billing/min-units"],
    staleTime: 60_000,
    placeholderData: { minUnitsPurchaseCard: 10, minUnitsPurchaseCrypto: 10 },
  });

  const bonusPercent = config?.bonusPercent ?? 100;
  const minTopupUnits = Math.max(
    minUnits?.minUnitsPurchaseCard ?? 10,
    minUnits?.minUnitsPurchaseCrypto ?? 10,
    10,
  );

  const message = useMemo(
    () => pp.message.replace("{percent}", String(bonusPercent)),
    [pp.message, bonusPercent],
  );

  const infoLines = useMemo(
    () => [
      pp.infoMinTopup.replace("{min}", String(minTopupUnits)),
      pp.infoBonus.replace("{percent}", String(bonusPercent)),
      pp.infoLimited,
    ],
    [pp, minTopupUnits, bonusPercent],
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

  useEffect(() => {
    if (!open || !showToGuest) return;
    const endsAt = ensurePromoOfferEndsAt();
    const tick = () => {
      setCountdown(formatPromoCountdown(endsAt - Date.now()));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [open, showToGuest]);

  useEffect(() => {
    if (!open) setInfoOpen(false);
  }, [open]);

  const closePopup = () => setOpen(false);

  const onCtaClick = (e: React.MouseEvent) => {
    e.preventDefault();
    void ensureWelcomeBonusCodeForGuest().finally(() => {
      markPromoTopupAfterAuth();
      closePopup();
      navigate(PROMO_AUTH_REGISTER_HREF);
    });
  };

  if (!config?.enabled || isMiniApp || !showToGuest) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : closePopup())}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-[min(calc(100vw-1rem),440px)] sm:max-w-[min(88vw,780px)] p-0 overflow-hidden border-amber-500/25 bg-zinc-950 gap-0 rounded-xl sm:rounded-lg [&>button]:hidden">
        <DialogTitle className="sr-only">{pp.title}</DialogTitle>
        <DialogDescription className="sr-only">{message}</DialogDescription>

        <div
          className="relative w-full aspect-square max-h-[min(92dvh,calc(100vw-1rem))] sm:aspect-[16/10] sm:max-h-none sm:min-h-[min(52vh,520px)]"
          onClick={() => {
            if (infoOpen) setInfoOpen(false);
          }}
        >
          <img
            src="/images/promo-banner.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none sm:hidden"
          />
          <img
            src="/images/promo-banner-desktop.png"
            alt=""
            className="absolute inset-0 hidden h-full w-full object-cover object-center pointer-events-none sm:block"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/65 pointer-events-none sm:bg-gradient-to-r sm:from-black/92 sm:via-black/55 sm:to-black/25" />

          <img
            src="/images/promo-logo.png"
            alt=""
            className="absolute left-2.5 top-2.5 sm:left-5 sm:top-5 z-[60] h-9 w-9 sm:h-12 sm:w-12 rounded-lg object-cover shadow-lg ring-2 ring-amber-500/50 pointer-events-none"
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

          <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-[65] flex flex-col items-start gap-2 max-w-[58%]">
            {infoOpen ? (
              <div
                className="w-full min-w-[200px] max-w-[280px] rounded-xl border border-white/25 bg-black/65 backdrop-blur-md px-3.5 py-3 shadow-xl text-left text-xs sm:text-sm text-white/95 space-y-2 pointer-events-auto"
                role="dialog"
                aria-label={pp.infoAriaLabel}
              >
                {infoLines.map((line) => (
                  <p key={line} className="leading-snug">
                    {line}
                  </p>
                ))}
              </div>
            ) : null}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setInfoOpen((v) => !v);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-amber-300 shadow-lg ring-1 ring-amber-500/40 touch-manipulation active:bg-black/75"
              aria-label={pp.infoAriaLabel}
              aria-expanded={infoOpen}
            >
              <CircleAlert className="h-5 w-5" strokeWidth={2.25} />
            </button>
          </div>

          <div className="absolute inset-0 z-[40] flex items-center justify-center p-3 sm:p-8 pointer-events-none">
            <div className="pointer-events-auto w-full max-w-[min(88vw,360px)] sm:max-w-[min(88%,560px)] rounded-2xl border border-white/25 bg-black/25 backdrop-blur-[2px] sm:bg-black/20 sm:backdrop-blur-sm px-4 py-4 sm:px-8 sm:py-7 shadow-2xl space-y-2.5 sm:space-y-4 text-center">
              <p className="text-sm sm:text-xl md:text-2xl font-display font-bold leading-snug text-amber-400/95 uppercase tracking-wide max-sm:leading-tight">
                {pp.badge}
              </p>
              <p className="text-sm sm:text-xl md:text-2xl font-display font-bold leading-snug text-white uppercase tracking-wide max-sm:leading-tight">
                {message}
              </p>
              <p
                className="font-mono text-base sm:text-xl font-bold tabular-nums tracking-wider text-amber-300/95"
                aria-live="polite"
              >
                {countdown}
              </p>
              <Button
                className="w-full casino-gold-bg text-white font-bold uppercase tracking-wider text-xs sm:text-base hover:opacity-90 h-10 sm:h-12"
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
