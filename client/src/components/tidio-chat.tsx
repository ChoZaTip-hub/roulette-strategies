import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GripVertical } from "lucide-react";
import { useI18n, type Language } from "@/lib/i18n";

const TIDIO_PUBLIC_KEY = "htylklymlb1yt5k2pvyyaxlqtx1tv0fo";
const TIDIO_SCRIPT_SRC = `https://code.tidio.co/${TIDIO_PUBLIC_KEY}.js`;
/** Цвет бренда: фон/акцент виджета Tidio (панель + setColorPalette). */
const TIDIO_WIDGET_COLOR = "#cea82b";

const TIDIO_OFFSET_STORAGE_KEY = "tidio-widget-extra-bottom-px";
/** Порог сдвига пальцем: ниже — считаем тапом по Tidio, не двигаем виджет. */
const DRAG_THRESHOLD_PX = 12;
/** Базовый отступ снизу (px) до кнопки Tidio; поверх него добавляется сохранённый сдвиг. */
const TIDIO_BASE_BOTTOM_PX = 24;
/** Ручка визуально над кнопкой: доп. подъём от низа кнопки (px). */
const DRAG_HANDLE_LIFT_PX = 76;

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

export function TidioChat() {
  const { language, t } = useI18n();
  const prevLangRef = useRef<string | null>(null);
  const [allowScript, setAllowScript] = useState(false);
  const [tidioReady, setTidioReady] = useState(false);
  const [extraBottom, setExtraBottom] = useState(() =>
    typeof window !== "undefined" ? clamp(readStoredTidioOffset(), 0, maxTidioExtraBottom()) : 0,
  );
  const styleHashRef = useRef<string | number | null>(null);

  const dragRef = useRef<{ startY: number; startOffset: number } | null>(null);
  const movedPastThresholdRef = useRef(false);
  const extraBottomRef = useRef(extraBottom);
  extraBottomRef.current = extraBottom;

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

  const persistOffset = useCallback((n: number) => {
    const c = clamp(n, 0, maxTidioExtraBottom());
    try {
      localStorage.setItem(TIDIO_OFFSET_STORAGE_KEY, String(c));
    } catch {
      /* ignore */
    }
  }, []);

  const onDragPointerDown = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startY: e.clientY, startOffset: extraBottomRef.current };
    movedPastThresholdRef.current = false;
  }, []);

  const onDragPointerMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    const dy = dragRef.current.startY - e.clientY;
    if (Math.abs(dy) > DRAG_THRESHOLD_PX) movedPastThresholdRef.current = true;
    if (!movedPastThresholdRef.current) return;
    const next = clamp(dragRef.current.startOffset + dy, 0, maxTidioExtraBottom());
    setExtraBottom(next);
  }, []);

  const onDragPointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      dragRef.current = null;
      if (movedPastThresholdRef.current) {
        setExtraBottom((v) => {
          const c = clamp(v, 0, maxTidioExtraBottom());
          persistOffset(c);
          return c;
        });
      }
      movedPastThresholdRef.current = false;
    },
    [persistOffset],
  );

  const handleNode =
    tidioReady && typeof document !== "undefined"
      ? createPortal(
          <button
            type="button"
            className="fixed flex h-10 w-10 cursor-grab touch-none items-center justify-center rounded-full border border-neutral-900/25 bg-[#cea82b] text-neutral-950 shadow-md active:cursor-grabbing"
            style={{
              right: "1rem",
              bottom: `calc(${TIDIO_BASE_BOTTOM_PX + DRAG_HANDLE_LIFT_PX}px + env(safe-area-inset-bottom, 0px) + ${extraBottom}px)`,
              zIndex: 2147483000,
            }}
            aria-label={t.support.tidioDragHandleHint}
            title={t.support.tidioDragHandleHint}
            onPointerDown={onDragPointerDown}
            onPointerMove={onDragPointerMove}
            onPointerUp={onDragPointerUp}
            onPointerCancel={onDragPointerUp}
            data-testid="tidio-vertical-drag-handle"
          >
            <GripVertical className="h-5 w-5 shrink-0 opacity-90" aria-hidden />
          </button>,
          document.body,
        )
      : null;

  return handleNode;
}
