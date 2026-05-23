/** Session flag: after auth, send user to /payment (from promo banner). */
export const PROMO_TOPUP_AFTER_AUTH_KEY = "roulettestrat_promo_topup_after_auth";

export function markPromoTopupAfterAuth(): void {
  try {
    sessionStorage.setItem(PROMO_TOPUP_AFTER_AUTH_KEY, "1");
  } catch {
    /* ignore */
  }
}

/** Safe in-app path from `?next=` (must start with `/`, not `//`). */
export function parseAuthNextParam(search: string): string | null {
  const q = search.startsWith("?") ? search.slice(1) : search;
  const next = new URLSearchParams(q).get("next")?.trim();
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

/** Where to go after login / register / OAuth (default `/`). */
export function resolvePostAuthPath(search: string): string {
  const fromQuery = parseAuthNextParam(search);
  if (fromQuery) return fromQuery;

  try {
    if (sessionStorage.getItem(PROMO_TOPUP_AFTER_AUTH_KEY) === "1") {
      sessionStorage.removeItem(PROMO_TOPUP_AFTER_AUTH_KEY);
      return "/payment";
    }
  } catch {
    /* ignore */
  }
  return "/";
}

export const PROMO_AUTH_REGISTER_HREF = "/auth?tab=register&next=/payment";

/** 24h countdown for guest welcome offer (stored in localStorage). */
export const PROMO_OFFER_ENDS_KEY = "roulettestrat_promo_offer_ends_at";
const PROMO_OFFER_DURATION_MS = 24 * 60 * 60 * 1000;

export function ensurePromoOfferEndsAt(): number {
  try {
    const raw = localStorage.getItem(PROMO_OFFER_ENDS_KEY);
    if (raw) {
      const ends = parseInt(raw, 10);
      if (Number.isFinite(ends) && ends > Date.now()) return ends;
    }
  } catch {
    /* ignore */
  }
  const ends = Date.now() + PROMO_OFFER_DURATION_MS;
  try {
    localStorage.setItem(PROMO_OFFER_ENDS_KEY, String(ends));
  } catch {
    /* ignore */
  }
  return ends;
}

export function formatPromoCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}
