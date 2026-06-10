const GTAG_ID = "G-177T9FK05X";

type GtagFn = {
  (...args: unknown[]): void;
  /** @internal stub marker */
  __isStub?: boolean;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

/** Standard gtag stub — must push `arguments`, not arrays, before gtag.js loads. */
export function ensureGtagStub(): GtagFn {
  window.dataLayer = window.dataLayer ?? [];
  if (window.gtag && window.gtag.__isStub !== false) {
    return window.gtag;
  }
  const gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  } as GtagFn;
  gtag.__isStub = true;
  window.gtag = gtag;
  return gtag;
}

export function pushGtag(...args: unknown[]): void {
  if (typeof window === "undefined") return;
  ensureGtagStub()(...args);
}

export function loadGtagScript(): void {
  if (typeof document === "undefined") return;
  ensureGtagStub();
  const gtag = window.gtag;
  if (!gtag) return;
  // Already configured in index.html on production builds.
  if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    gtag("config", GTAG_ID);
    return;
  }
  if (document.querySelector('script[data-gtag-managed="true"]')) return;

  gtag("js", new Date());
  gtag("config", GTAG_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`;
  script.setAttribute("data-gtag-managed", "true");
  document.head.appendChild(script);
}

export { GTAG_ID };
