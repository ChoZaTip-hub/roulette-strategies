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
