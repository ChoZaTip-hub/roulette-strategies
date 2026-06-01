import type { ComponentType } from "react";

/**
 * After deploy, cached index.html may reference missing JS chunks (blank lazy routes).
 * Reload once so the browser picks up fresh assets.
 */
export function lazyWithReload<T extends { default: ComponentType<unknown> }>(
  importFn: () => Promise<T>,
): () => Promise<T> {
  return () =>
    importFn().catch((error: unknown) => {
      const key = "vite-chunk-reload";
      if (sessionStorage.getItem(key) !== "1") {
        sessionStorage.setItem(key, "1");
        window.location.reload();
        return new Promise<T>(() => {});
      }
      sessionStorage.removeItem(key);
      throw error;
    });
}
