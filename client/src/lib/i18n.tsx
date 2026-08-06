import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { Language, TranslationKeys } from "./i18n-types";
import { LANGUAGES, chipsWordRu } from "./i18n-types";
import { loadTranslation, primeTranslationCache } from "./load-translation";
import en from "./translations/en";

export type { Language, TranslationKeys } from "./i18n-types";
export { LANGUAGES, chipsWordRu } from "./i18n-types";

primeTranslationCache("en", en);

const SUPPORTED: Language[] = [
  "en",
  "ru",
  "es",
  "fr",
  "de",
  "pt",
  "zh",
  "id",
  "tr",
  "th",
  "vi",
  "km",
  "ms",
  "tl",
  "ar",
];

function isLanguage(value: string | null | undefined): value is Language {
  return value != null && (SUPPORTED as string[]).includes(value);
}

function readStoredLanguage(): Language {
  try {
    const saved = localStorage.getItem("language");
    return isLanguage(saved) ? saved : "en";
  } catch {
    return "en";
  }
}

type I18nContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationKeys;
  /** True while switching to a locale not yet in cache */
  localeLoading: boolean;
};

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  t: en,
  localeLoading: false,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const initialLang = readStoredLanguage();
  const [language, setLanguageState] = useState<Language>(initialLang);
  const [t, setT] = useState<TranslationKeys>(en);
  const [localeLoading, setLocaleLoading] = useState(initialLang !== "en");

  const applyLanguage = useCallback(async (lang: Language) => {
    if (lang === "en") {
      setT(en);
      setLocaleLoading(false);
      return;
    }
    setLocaleLoading(true);
    try {
      const loaded = await loadTranslation(lang);
      setT(loaded);
    } finally {
      setLocaleLoading(false);
    }
  }, []);

  useEffect(() => {
    void applyLanguage(language);
  }, [language, applyLanguage]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("language", lang);
    } catch {
      /* ignore when storage is blocked */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const applyDetectedLanguage = async () => {
      try {
        const saved = localStorage.getItem("language");
        if (isLanguage(saved)) return;
      } catch {
        /* storage blocked; still try detection and apply in-memory */
      }

      try {
        const res = await fetch("/api/i18n/detect-language", { credentials: "include" });
        if (!res.ok) return;
        const data = (await res.json()) as { language?: unknown };
        const detected = typeof data.language === "string" ? data.language : null;
        if (!isLanguage(detected) || cancelled) return;
        setLanguageState(detected);
        try {
          localStorage.setItem("language", detected);
        } catch {
          /* ignore when storage is blocked */
        }
      } catch {
        /* keep current fallback language */
      }
    };

    void applyDetectedLanguage();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, localeLoading }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
