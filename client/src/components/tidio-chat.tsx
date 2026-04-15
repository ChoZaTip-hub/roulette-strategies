import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n, type Language } from "@/lib/i18n";

const TIDIO_PUBLIC_KEY = "htylklymlb1yt5k2pvyyaxlqtx1tv0fo";
const TIDIO_SCRIPT_SRC = `https://code.tidio.co/${TIDIO_PUBLIC_KEY}.js`;
/** Цвет бренда: фон/акцент виджета Tidio (панель + setColorPalette). */
const TIDIO_WIDGET_COLOR = "#cea82b";

const TIDIO_OFFSET_STORAGE_KEY = "tidio-widget-extra-bottom-px";
/** Порог вертикального сдвига: ниже — считаем тапом, вызываем open(). */
const DRAG_THRESHOLD_PX = 12;
/** Базовый отступ снизу (px) до кнопки Tidio; поверх него добавляется сохранённый сдвиг. */
const TIDIO_BASE_BOTTOM_PX = 24;
/**
 * Пока iframe «компактный», рисуем невидимый оверлей для тапа/перетаскивания.
 * Реальный лаунчер Tidio на мобильных часто 250–400px по высоте; 220px давало hitbox=null → скроллилась страница.
 */
const LAUNCHER_MAX_AREA_PX = 200_000;
const LAUNCHER_MAX_HEIGHT_PX = 520;

function mapLanguageToTidio(lang: Language): string {
  switch (lang) {
    case "ru":
      return "ru";
    case "es":
      return "es";
    case "fr":
      return "fr";
    case "de":
      return "de";
    case "pt":
      return "pt";
    case "zh":
      return "zh-CN";
    case "tr":
      return "tr";
    case "en":
      return "en";
    case "id":
    default:
      return "en";
  }
}

function cleanupTidioArtifacts() {
  document
    .querySelectorAll('script[data-tidio-managed="true"], script[src*="code.tidio.co/"]')
    .forEach((node) => node.remove());

  document
    .querySelectorAll('iframe[src*="tidio"], iframe[id*="tidio"], div[id*="tidio-chat"], div[class*="tidio"]')
    .forEach((node) => node.remove());
}

type TidioChatApi = {
  setColorPalette?: (hex: string) => void;
  on?: (event: string, cb: () => void) => void;
  adjustStyles?: (css: string) => string | number | null | undefined;
  removeStyles?: (hash: string | number) => void;
  open?: () => void;
};

function applyTidioLightChrome() {
  const api = (window as Window & { tidioChatApi?: TidioChatApi }).tidioChatApi;
  try {
    api?.setColorPalette?.(TIDIO_WIDGET_COLOR);
  } catch {
    /* ignore */
  }
}

function whenTidioReady(run: () => void) {
  const w = window as Window & { tidioChatApi?: TidioChatApi };
  if (w.tidioChatApi?.setColorPalette) {
    run();
    return;
  }
  if (w.tidioChatApi?.on) {
    w.tidioChatApi.on("ready", run);
    return;
  }
  document.addEventListener("tidioChat-ready", run, { once: true });
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function readStoredTidioOffset(): number {
  try {
    const v = localStorage.getItem(TIDIO_OFFSET_STORAGE_KEY);
    if (v == null || v === "") return 0;
    const n = Number.parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

function maxTidioExtraBottom(): number {
  if (typeof window === "undefined") return 480;
  return Math.max(0, Math.round(window.innerHeight * 0.65) - 96);
}

function findTidioIframe(): HTMLIFrameElement | null {
  return (
    document.querySelector<HTMLIFrameElement>("#tidio-chat-iframe") ??
    document.querySelector<HTMLIFrameElement>("#tidio iframe") ??
    document.querySelector<HTMLIFrameElement>('[id^="tidio"] iframe') ??
    document.querySelector<HTMLIFrameElement>('iframe[src*="tidio"]') ??
    null
  );
}

type Hitbox = { left: number; top: number; size: number };

function hitboxClose(a: Hitbox, b: Hitbox, eps = 1) {
  return (
    Math.abs(a.left - b.left) < eps &&
    Math.abs(a.top - b.top) < eps &&
    Math.abs(a.size - b.size) < eps
  );
}

export function TidioChat() {
  const { language } = useI18n();
  const prevLangRef = useRef<string | null>(null);
  const [allowScript, setAllowScript] = useState(false);
  const [tidioReady, setTidioReady] = useState(false);
  const [extraBottom, setExtraBottom] = useState(() =>
    typeof window !== "undefined" ? clamp(readStoredTidioOffset(), 0, maxTidioExtraBottom()) : 0,
  );
  const styleHashRef = useRef<string | number | null>(null);

  const [hitbox, setHitbox] = useState<Hitbox | null>(null);

  const dragRef = useRef<{ startY: number; startOffset: number } | null>(null);
  const movedPastThresholdRef = useRef(false);
  /** Пока палец на оверлее — блокируем скролл документа (touchmove passive:false). */
  const overlayCaptureRef = useRef(false);
  const docTouchBlockRef = useRef<((ev: TouchEvent) => void) | null>(null);
  const extraBottomRef = useRef(extraBottom);
  extraBottomRef.current = extraBottom;

  const syncHitbox = useCallback(() => {
    if (!tidioReady) return;
    const el = findTidioIframe();
    if (!el) {
      setHitbox((p) => (p === null ? p : null));
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) {
      setHitbox((p) => (p === null ? p : null));
      return;
    }
    const area = r.width * r.height;
    if (r.height > LAUNCHER_MAX_HEIGHT_PX || area > LAUNCHER_MAX_AREA_PX) {
      setHitbox((p) => (p === null ? p : null));
      return;
    }
    const size = Math.max(r.width, r.height);
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const next: Hitbox = { left: cx - size / 2, top: cy - size / 2, size };
    setHitbox((prev) => {
      if (prev && hitboxClose(prev, next)) return prev;
      return next;
    });
  }, [tidioReady]);

  useEffect(() => {
    const onResize = () => setExtraBottom((v) => clamp(v, 0, maxTidioExtraBottom()));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const arm = () => {
      if (!cancelled) setAllowScript(true);
    };
    const idleId =
      typeof requestIdleCallback !== "undefined"
        ? requestIdleCallback(arm, { timeout: 4000 })
        : null;
    const timeoutId = window.setTimeout(arm, 2800);
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (idleId !== null && typeof cancelIdleCallback !== "undefined") {
        cancelIdleCallback(idleId);
      }
    };
  }, []);

  useEffect(() => {
    if (!allowScript) return;

    const targetLang = mapLanguageToTidio(language);
    const langChanged = prevLangRef.current !== null && prevLangRef.current !== targetLang;

    const doc = document as Document & { tidioChatLang?: string; tidioChatTheme?: string };
    doc.tidioChatLang = targetLang;
    doc.tidioChatTheme = "light";
    (window as Window & { tidioChatTheme?: string }).tidioChatTheme = "light";

    if (langChanged) {
      setTidioReady(false);
      cleanupTidioArtifacts();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).tidioChatApi;
    }

    const boot = () => {
      applyTidioLightChrome();
      setTidioReady(true);
    };

    const alreadyInjected = !!document.querySelector('script[data-tidio-managed="true"]');
    if (!alreadyInjected) {
      const script = document.createElement("script");
      script.src = TIDIO_SCRIPT_SRC;
      script.async = true;
      script.setAttribute("data-tidio-managed", "true");
      document.body.appendChild(script);
      whenTidioReady(boot);
    } else {
      whenTidioReady(boot);
    }

    prevLangRef.current = targetLang;
  }, [language, allowScript]);

  useEffect(() => {
    if (!tidioReady) return;
    const api = (window as Window & { tidioChatApi?: TidioChatApi }).tidioChatApi;
    if (!api?.adjustStyles) return;

    const prevHash = styleHashRef.current;
    if (prevHash != null && api.removeStyles) {
      try {
        api.removeStyles(prevHash);
      } catch {
        /* ignore */
      }
      styleHashRef.current = null;
    }

    const b = TIDIO_BASE_BOTTOM_PX;
    const css = `#tidio, #tidio-chat-iframe { bottom: calc(${b}px + env(safe-area-inset-bottom, 0px) + ${extraBottom}px) !important; }`;
    try {
      const hash = api.adjustStyles(css);
      if (hash !== undefined && hash !== null) styleHashRef.current = hash;
    } catch {
      /* ignore */
    }

    return () => {
      const a = (window as Window & { tidioChatApi?: TidioChatApi }).tidioChatApi;
      const h = styleHashRef.current;
      if (h != null && a?.removeStyles) {
        try {
          a.removeStyles(h);
        } catch {
          /* ignore */
        }
      }
      styleHashRef.current = null;
    };
  }, [extraBottom, tidioReady]);

  useEffect(() => {
    if (!tidioReady) return;
    syncHitbox();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => syncHitbox());
      try {
        ro.observe(document.documentElement);
      } catch {
        /* ignore */
      }
      const iframe = findTidioIframe();
      if (iframe) {
        try {
          ro.observe(iframe);
        } catch {
          /* ignore */
        }
      }
    }
    window.addEventListener("scroll", syncHitbox, true);
    window.addEventListener("resize", syncHitbox);
    const intervalId = window.setInterval(syncHitbox, 350);
    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", syncHitbox, true);
      window.removeEventListener("resize", syncHitbox);
      window.clearInterval(intervalId);
    };
  }, [tidioReady, extraBottom, syncHitbox]);

  const persistOffset = useCallback((n: number) => {
    const c = clamp(n, 0, maxTidioExtraBottom());
    try {
      localStorage.setItem(TIDIO_OFFSET_STORAGE_KEY, String(c));
    } catch {
      /* ignore */
    }
  }, []);

  const onOverlayPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    overlayCaptureRef.current = true;
    const blockDocScroll = (ev: TouchEvent) => {
      ev.preventDefault();
    };
    docTouchBlockRef.current = blockDocScroll;
    document.addEventListener("touchmove", blockDocScroll, { passive: false, capture: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startY: e.clientY, startOffset: extraBottomRef.current };
    movedPastThresholdRef.current = false;
  }, []);

  const onOverlayPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (overlayCaptureRef.current) e.preventDefault();
    if (!dragRef.current) return;
    const dy = dragRef.current.startY - e.clientY;
    if (Math.abs(dy) > DRAG_THRESHOLD_PX) movedPastThresholdRef.current = true;
    if (!movedPastThresholdRef.current) return;
    const next = clamp(dragRef.current.startOffset + dy, 0, maxTidioExtraBottom());
    setExtraBottom(next);
  }, []);

  const detachDocTouchBlock = useCallback(() => {
    const fn = docTouchBlockRef.current;
    if (fn) {
      document.removeEventListener("touchmove", fn, { capture: true });
      docTouchBlockRef.current = null;
    }
  }, []);

  const onOverlayPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      overlayCaptureRef.current = false;
      detachDocTouchBlock();
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      const wasDrag = movedPastThresholdRef.current;
      dragRef.current = null;
      movedPastThresholdRef.current = false;

      if (wasDrag) {
        setExtraBottom((v) => {
          const c = clamp(v, 0, maxTidioExtraBottom());
          persistOffset(c);
          return c;
        });
        requestAnimationFrame(syncHitbox);
        return;
      }

      try {
        (window as Window & { tidioChatApi?: TidioChatApi }).tidioChatApi?.open?.();
      } catch {
        /* ignore */
      }
    },
    [persistOffset, syncHitbox, detachDocTouchBlock],
  );

  useEffect(() => {
    return () => {
      const fn = docTouchBlockRef.current;
      if (fn) document.removeEventListener("touchmove", fn, { capture: true });
      docTouchBlockRef.current = null;
    };
  }, []);

  const overlay =
    tidioReady && hitbox && typeof document !== "undefined"
      ? createPortal(
          <div
            role="presentation"
            aria-hidden
            className="fixed rounded-full touch-none"
            style={{
              left: hitbox.left,
              top: hitbox.top,
              width: hitbox.size,
              height: hitbox.size,
              zIndex: 2147483646,
              opacity: 0,
              background: "transparent",
              boxShadow: "none",
              border: "none",
              margin: 0,
              padding: 0,
              pointerEvents: "auto",
              touchAction: "none",
              overscrollBehavior: "none",
            }}
            data-testid="tidio-launcher-hit-overlay"
            onPointerDown={onOverlayPointerDown}
            onPointerMove={onOverlayPointerMove}
            onPointerUp={onOverlayPointerUp}
            onPointerCancel={onOverlayPointerUp}
            onLostPointerCapture={() => {
              overlayCaptureRef.current = false;
              detachDocTouchBlock();
            }}
          />,
          document.body,
        )
      : null;

  return overlay;
}
