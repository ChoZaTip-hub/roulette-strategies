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
    if (parsed && parsed.country && parsed.nationalNumber != null) {
      setCountry(parsed.country ?? defaultCountry);
      setLocalDigits(String(parsed.nationalNumber));
      return;
    }

    // Fallback: keep digits as-is if parsing fails.
    setLocalDigits(v.replace(/[^\d]/g, ""));
  }, [value, defaultCountry]);

  const callingCode = getCountryCallingCode(country);

  const emitChange = React.useCallback(
    (nextLocalDigits: string) => {
      const digits = nextLocalDigits.replace(/[^\d]/g, "");
      setLocalDigits(digits);
      onChange(digits ? `+${callingCode}${digits}` : "");
    },
    [callingCode, onChange],
  );

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Select
        value={country}
        onValueChange={(next) => {
          const nextCountry = next as CountryCode;
          setCountry(nextCountry);
          // Re-emit with the new prefix, but keep the same local digits.
          onChange(localDigits ? `+${getCountryCallingCode(nextCountry)}${localDigits}` : "");
        }}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue
            placeholder="Country"
            aria-label="Country"
            // Radix uses children internally; this prop is just for accessibility fallback.
          />
        </SelectTrigger>
        <SelectContent>
          {COUNTRIES.map((c) => {
            const name = displayNames?.of(c) ?? c;
            const code = getCountryCallingCode(c);
            return (
              <SelectItem key={c} value={c}>
                {name} (+{code})
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-2 border border-input rounded-md px-2 py-1.5 h-9 flex-1 min-w-0">
        <span className="text-sm text-muted-foreground font-mono whitespace-nowrap">+{callingCode}</span>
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

