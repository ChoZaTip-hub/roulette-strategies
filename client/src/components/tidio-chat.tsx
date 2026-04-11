import { useEffect, useRef, useState } from "react";
import { useI18n, type Language } from "@/lib/i18n";

const TIDIO_PUBLIC_KEY = "htylklymlb1yt5k2pvyyaxlqtx1tv0fo";
const TIDIO_SCRIPT_SRC = `https://code.tidio.co/${TIDIO_PUBLIC_KEY}.js`;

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
    (document as Document & { tidioChatLang?: string; tidioChatTheme?: string }).tidioChatLang = targetLang;
    (document as Document & { tidioChatTheme?: string }).tidioChatTheme = "light";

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
    }

    prevLangRef.current = targetLang;
  }, [language, allowScript]);

  return null;
}

