import { useEffect, useRef } from "react";
import { useI18n, type Language } from "@/lib/i18n";

const TIDIO_PUBLIC_KEY = "htylklymlb1yt5k2pvyyaxlqtx1tv0fo";
const TIDIO_SCRIPT_SRC = `https://code.tidio.co/${TIDIO_PUBLIC_KEY}.js`;
const TIDIO_LIGHT_PALETTE = "#f0c968";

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

  useEffect(() => {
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

    // Keep widget controls readable on devices/browsers that force dark form fields.
    const applyWidgetPalette = () => {
      const api = (window as Window & { tidioChatApi?: { setColorPalette?: (color: string) => void } }).tidioChatApi;
      api?.setColorPalette?.(TIDIO_LIGHT_PALETTE);
    };
    const onReady = () => applyWidgetPalette();

    if ((window as Window & { tidioChatApi?: unknown }).tidioChatApi) {
      onReady();
    } else {
      document.addEventListener("tidioChat-ready", onReady, { once: true });
    }

    prevLangRef.current = targetLang;

    return () => {
      document.removeEventListener("tidioChat-ready", onReady);
    };
  }, [language]);

  return null;
}

