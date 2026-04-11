import { useEffect, useRef, useState } from "react";
import { useI18n, type Language } from "@/lib/i18n";

const TIDIO_PUBLIC_KEY = "htylklymlb1yt5k2pvyyaxlqtx1tv0fo";
const TIDIO_SCRIPT_SRC = `https://code.tidio.co/${TIDIO_PUBLIC_KEY}.js`;
/** Цвет бренда: фон/акцент виджета Tidio (панель + setColorPalette). */
const TIDIO_WIDGET_COLOR = "#cea82b";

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
    // Tidio may not provide Indonesian in all plans/widgets; fallback to English.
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

export function TidioChat() {
  const { language } = useI18n();
  const prevLangRef = useRef<string | null>(null);
  /** Не грузим Tidio в первые секунды: idle или максимум ~3.5s — меньше конкуренции с LCP/JS. */
  const [allowScript, setAllowScript] = useState(false);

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

    // Must be set before script bootstraps.
    const doc = document as Document & { tidioChatLang?: string; tidioChatTheme?: string };
    doc.tidioChatLang = targetLang;
    doc.tidioChatTheme = "light";
    (window as Window & { tidioChatTheme?: string }).tidioChatTheme = "light";

    if (langChanged) {
      cleanupTidioArtifacts();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).tidioChatApi;
    }

    const alreadyInjected = !!document.querySelector('script[data-tidio-managed="true"]');
    if (!alreadyInjected) {
      const script = document.createElement("script");
      script.src = TIDIO_SCRIPT_SRC;
      script.async = true;
      script.setAttribute("data-tidio-managed", "true");
      document.body.appendChild(script);
      whenTidioReady(() => applyTidioLightChrome());
    }

    prevLangRef.current = targetLang;
  }, [language, allowScript]);

  return null;
}

