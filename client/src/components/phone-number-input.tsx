"use client";

import * as React from "react";
import { getCountryCallingCode, getCountries, parsePhoneNumberFromString } from "libphonenumber-js";
import type { CountryCode } from "libphonenumber-js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PhoneNumberInputProps = {
  /** Full E.164 value like "+14155552671" */
  value: string;
  onChange: (nextValue: string) => void;
  defaultCountry?: CountryCode; // ISO-3166-1 alpha-2 like "US"
  placeholder?: string;
  language?: string; // "ru" | "en" | ...
  className?: string;
  inputTestId?: string;
};

const COUNTRIES = getCountries();

function localeForDisplayNames(language?: string): string {
  switch (language) {
    case "ru":
      return "ru-RU";
    case "es":
      return "es-ES";
    case "fr":
      return "fr-FR";
    case "de":
      return "de-DE";
    case "pt":
      return "pt-PT";
    case "zh":
      return "zh-CN";
    case "id":
      return "id-ID";
    case "tr":
      return "tr-TR";
    case "en":
    default:
      return "en-US";
  }
}

function getNationalPlaceholder(placeholder?: string) {
  if (!placeholder) return undefined;
  // Try to strip the leading "+<code>" part so the remaining placeholder fits the "national number" digits input.
  return placeholder.replace(/^\s*\+\s*\d+\s*/, "");
}

function countryLabel(language?: string): string {
  switch (language) {
    case "ru":
      return "Страна";
    case "es":
      return "País";
    case "fr":
      return "Pays";
    case "de":
      return "Land";
    case "pt":
      return "País";
    case "zh":
      return "国家";
    case "id":
      return "Negara";
    case "tr":
      return "Ülke";
    case "en":
    default:
      return "Country";
  }
}

export default function PhoneNumberInput({
  value,
  onChange,
  defaultCountry = "US",
  placeholder,
  language,
  className,
  inputTestId,
}: PhoneNumberInputProps) {
  const [country, setCountry] = React.useState<CountryCode>(defaultCountry);
  const [localDigits, setLocalDigits] = React.useState<string>("");

  const inputPlaceholder = getNationalPlaceholder(placeholder);
  const localizedCountryLabel = countryLabel(language);

  const displayNames = React.useMemo(() => {
    try {
      return new Intl.DisplayNames([localeForDisplayNames(language)], { type: "region" });
    } catch {
      return null;
    }
  }, [language]);

  // Keep internal state in sync with external form value.
  React.useEffect(() => {
    const v = value?.trim() ?? "";
    if (!v) {
      setLocalDigits("");
      return;
    }

    const parsed = parsePhoneNumberFromString(v);
    const digitsOnly = v.replace(/[^\d]/g, "");

    const inferredCountry: CountryCode | null = parsed?.country ? (parsed.country as CountryCode) : null;
    const countryToUse = inferredCountry ?? country ?? defaultCountry;
    const codeDigits = String(getCountryCallingCode(countryToUse));

    // Always remove the calling code digits from what we display as "national/local digits".
    // This prevents the UI from "injecting" the country code back into the editable field.
    const withoutCallingCode = digitsOnly.startsWith(codeDigits) ? digitsOnly.slice(codeDigits.length) : digitsOnly;
    setLocalDigits(withoutCallingCode);

    if (inferredCountry && inferredCountry !== country) setCountry(inferredCountry);
  }, [value, defaultCountry, country]);

  const callingCode = getCountryCallingCode(country);

  const emitChange = React.useCallback(
    (nextLocalDigits: string) => {
      const digits = nextLocalDigits.replace(/[^\d]/g, "");
      setLocalDigits(digits);
      onChange(digits ? `+${callingCode}${digits}` : "");
    },
    [callingCode, onChange],
  );

  const countriesSorted = React.useMemo(() => {
    const locale = localeForDisplayNames(language);
    const nameOf = (c: CountryCode) => displayNames?.of(c) ?? c;
    return COUNTRIES.slice().sort((a, b) => {
      const na = nameOf(a as CountryCode);
      const nb = nameOf(b as CountryCode);
      return na.localeCompare(nb, locale, { sensitivity: "base" });
    });
  }, [language, displayNames]);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Select
        value={country}
        onValueChange={(next) => {
          const nextCountry = next as CountryCode;
          setCountry(nextCountry);
          // Important:
          // - Do NOT emit `+<code>` into the form on country change.
          // - Only emit when user types digits in the input, so the input stays "local digits only".
        }}
      >
        <SelectTrigger className="w-[156px] font-description text-sm uppercase tracking-wide">
          <SelectValue
            placeholder={localizedCountryLabel}
            aria-label={localizedCountryLabel}
            // Radix uses children internally; this prop is just for accessibility fallback.
          />
        </SelectTrigger>
        <SelectContent className="font-description text-sm uppercase tracking-wide">
          {countriesSorted.map((c) => {
            const name = displayNames?.of(c) ?? c;
            const code = getCountryCallingCode(c);
            return (
              <SelectItem key={c} value={c} className="font-description text-sm uppercase tracking-wide">
                {name} (+{code})
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

        <div className="flex items-center gap-2 border border-input rounded-md px-2 py-1.5 h-9 flex-1 min-w-0">
          <Input
            type="tel"
            inputMode="numeric"
            className="flex-1 border-0 bg-transparent px-0 py-0 text-sm md:text-base"
            placeholder={inputPlaceholder}
            value={localDigits}
            onChange={(e) => emitChange(e.target.value)}
            data-testid={inputTestId}
          />
        </div>
    </div>
  );
}

