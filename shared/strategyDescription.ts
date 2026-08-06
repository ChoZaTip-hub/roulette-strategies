/** Shown to admins after POST/PUT strategy (OpenAI auto-translate outcome). */
export type StrategyDescriptionTranslationSaveInfo =
  | { saved: true }
  | {
      saved: false;
      reason:
        | "empty_description"
        | "no_api_key"
        | "openai_http"
        | "openai_no_content"
        | "openai_json_parse"
        | "network";
      httpStatus?: number;
      detail?: string;
    };

/** Locales supported by the site UI — strategy descriptions are translated into each. */
export const STRATEGY_DESCRIPTION_LOCALES = [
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
] as const;

export type StrategyDescriptionLocale = (typeof STRATEGY_DESCRIPTION_LOCALES)[number];

export function isStrategyDescriptionLocale(s: string): s is StrategyDescriptionLocale {
  return (STRATEGY_DESCRIPTION_LOCALES as readonly string[]).includes(s);
}

/** Parses `?locale=` for session/active and similar; defaults to English. */
export function parseStrategyDescriptionLocaleQuery(raw: unknown): StrategyDescriptionLocale {
  return typeof raw === "string" && isStrategyDescriptionLocale(raw) ? raw : "en";
}

type VersionLike = {
  descriptionSnapshot: string;
  descriptionTranslations?: Record<string, string> | null;
};

/**
 * Picks the description for the current UI language.
 * When `locale` is set: use that translation, else English from the map, else the stored snapshot.
 * When `locale` is omitted (server-internal): always the snapshot (authoritative DB text).
 */
export function pickLocalizedStrategyDescription(
  version: VersionLike | null | undefined,
  locale: StrategyDescriptionLocale | undefined,
): string {
  if (!version) return "";
  const snap = version.descriptionSnapshot ?? "";
  const t = version.descriptionTranslations;
  if (locale && t && typeof t === "object") {
    const loc = t[locale];
    if (typeof loc === "string" && loc.trim()) return loc;
    const en = t.en;
    if (typeof en === "string" && en.trim()) return en;
  }
  return snap;
}
