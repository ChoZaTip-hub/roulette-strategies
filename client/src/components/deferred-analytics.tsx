import { useEffect } from "react";
import { ensureGtagStub, loadGtagScript } from "@/lib/gtag";

/** Init gtag stub immediately; load gtag.js after idle so it does not compete with LCP. */
export function DeferredAnalytics() {
  useEffect(() => {
    ensureGtagStub();

    let cancelled = false;

    const load = () => {
      if (cancelled) return;
      loadGtagScript();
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
