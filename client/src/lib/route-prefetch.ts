import type { Language } from "./i18n-types";
import { queryClient } from "./queryClient";

const prefetchedChunks = new Set<string>();

/** Preload a lazy route chunk on hover/focus (sidebar, links). */
export function prefetchRouteChunk(importFn: () => Promise<unknown>): void {
  const key = importFn.toString();
  if (prefetchedChunks.has(key)) return;
  prefetchedChunks.add(key);
  void importFn();
}

export function prefetchDashboardData(): void {
  void queryClient.prefetchQuery({ queryKey: ["/api/wallet"] });
  void queryClient.prefetchQuery({ queryKey: ["/api/purchases"] });
  void queryClient.prefetchQuery({ queryKey: ["/api/sessions"] });
}

export function prefetchStrategiesData(): void {
  void queryClient.prefetchQuery({ queryKey: ["/api/strategies/available"] });
  void queryClient.prefetchQuery({ queryKey: ["/api/wallet"] });
}

export function prefetchPlayData(language: Language): void {
  void queryClient.prefetchQuery({ queryKey: ["/api/purchases/playable"] });
  void queryClient.prefetchQuery({
    queryKey: ["/api/sessions/active", language],
    queryFn: async () => {
      const res = await fetch(
        `/api/sessions/active?locale=${encodeURIComponent(language)}`,
        { credentials: "include" },
      );
      if (res.status === 401) return null;
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
  });
}

/** Preload route chunk + API data before navigation (sidebar hover). */
export function warmRoute(url: string, language: Language): void {
  switch (url) {
    case "/":
      prefetchRouteChunk(() => import("@/pages/home"));
      break;
    case "/dashboard":
      prefetchRouteChunk(() => import("@/pages/dashboard"));
      prefetchDashboardData();
      break;
    case "/strategies":
      prefetchRouteChunk(() => import("@/pages/strategies"));
      prefetchStrategiesData();
      break;
    case "/play":
      prefetchRouteChunk(() => import("@/pages/play"));
      prefetchPlayData(language);
      break;
    case "/account":
      prefetchRouteChunk(() => import("@/pages/account"));
      void queryClient.prefetchQuery({ queryKey: ["/api/account"] });
      break;
    case "/payment":
    case "/topup":
      prefetchRouteChunk(() => import("@/pages/topup"));
      void queryClient.prefetchQuery({ queryKey: ["/api/wallet"] });
      break;
    case "/tariffs":
      prefetchRouteChunk(() => import("@/pages/tariffs"));
      void queryClient.prefetchQuery({ queryKey: ["/api/strategies/catalog"] });
      break;
    default:
      break;
  }
}

export function navWarmHandlers(url: string, language: Language) {
  const run = () => warmRoute(url, language);
  return {
    onMouseEnter: run,
    onFocus: run,
    onTouchStart: run,
  };
}
