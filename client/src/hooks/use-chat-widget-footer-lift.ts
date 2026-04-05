import { useEffect } from "react";

const VAR_NAME = "--chat-widget-footer-lift";

/** Pixels to lift fixed bottom-right chat widgets so they sit above #site-footer when it is in view. */
function computeFooterLiftPx(footer: HTMLElement): number {
  const rect = footer.getBoundingClientRect();
  const vh = window.visualViewport?.height ?? window.innerHeight;
  const gap = 8;
  // Footer occupies viewport from rect.top downward; lift = distance from viewport bottom to footer top.
  const lift = Math.max(0, vh - rect.top + gap);
  // Subpixel avoids 1px stair-stepping while scrolling.
  return Math.round(lift * 10) / 10;
}

export function useChatWidgetFooterLift() {
  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;

    const main = document.querySelector<HTMLElement>("main.app-scroll");

    let raf = 0;
    const apply = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const lift = computeFooterLiftPx(footer);
        document.documentElement.style.setProperty(VAR_NAME, `${lift}px`);
      });
    };

    apply();

    const ro = new ResizeObserver(apply);
    ro.observe(footer);

    const onScroll = () => apply();
    main?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.visualViewport?.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      main?.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.visualViewport?.removeEventListener("resize", onScroll);
      document.documentElement.style.removeProperty(VAR_NAME);
    };
  }, []);
}
