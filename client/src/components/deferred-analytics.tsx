import { useEffect } from "react";

const GTAG_ID = "G-177T9FK05X";

/** Load Google Analytics after idle so it does not compete with LCP / route chunks. */
export function DeferredAnalytics() {
  useEffect(() => {
    let cancelled = false;

    const load = () => {
      if (cancelled || document.querySelector('script[data-gtag-managed="true"]')) return;

      window.dataLayer = window.dataLayer || [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      function gtag(...args: any[]) {
        window.dataLayer!.push(args);
      }
      (window as Window & { gtag?: typeof gtag }).gtag = gtag;
      gtag("js", new Date());
      gtag("config", GTAG_ID);

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`;
      script.setAttribute("data-gtag-managed", "true");
      document.head.appendChild(script);
    };

    const idleId =
      typeof requestIdleCallback !== "undefined"
        ? requestIdleCallback(load, { timeout: 5000 })
        : null;
    const timeoutId = window.setTimeout(load, 3500);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (idleId !== null && typeof cancelIdleCallback !== "undefined") {
        cancelIdleCallback(idleId);
      }
    };
  }, []);

  return null;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}
