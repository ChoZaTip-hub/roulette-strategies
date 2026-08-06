import type { Language, TranslationKeys } from "./i18n-types";

const loaders: Record<Language, () => Promise<{ default: TranslationKeys }>> = {
  en: () => import("./translations/en"),
  ru: () => import("./translations/ru"),
  es: () => import("./translations/es"),
  fr: () => import("./translations/fr"),
  de: () => import("./translations/de"),
  pt: () => import("./translations/pt"),
  zh: () => import("./translations/zh"),
  id: () => import("./translations/id"),
  tr: () => import("./translations/tr"),
  th: () => import("./translations/th"),
  vi: () => import("./translations/vi"),
  km: () => import("./translations/km"),
  ms: () => import("./translations/ms"),
  tl: () => import("./translations/tl"),
  ar: () => import("./translations/ar"),
};

const cache = new Map<Language, TranslationKeys>();

/** Load locale strings on demand (one language per chunk). */
export async function loadTranslation(lang: Language): Promise<TranslationKeys> {
  const cached = cache.get(lang);
  if (cached) return cached;
  const mod = await loaders[lang]();
  cache.set(lang, mod.default);
  return mod.default;
}

/** Eager-load English for first paint (small initial bundle vs all locales). */
export function primeTranslationCache(lang: Language, t: TranslationKeys): void {
  cache.set(lang, t);
}
