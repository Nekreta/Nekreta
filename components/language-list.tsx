"use client";

import "flag-icons/css/flag-icons.min.css";

import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { LANGUAGES, type Language, type LanguageCode } from "@/i18n/languages";
import { cn } from "@/lib/utils";

/** A language's flag, from flag-icons or one of our own in public/flags/. */
export function Flag({ flag, className }: { flag: string; className?: string }) {
  // flag-icons draws flags 4:3, 1em high; our own flags use the same size.
  const shape = cn("overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]", className);
  if (flag.startsWith("custom:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/flags/${flag.slice("custom:".length)}.svg`}
        alt=""
        aria-hidden="true"
        className={cn("inline-block h-[1em] w-[1.3333em] shrink-0 object-cover", shape)}
      />
    );
  }
  return <span aria-hidden="true" className={cn("fi", `fi-${flag}`, "shrink-0", shape)} />;
}

/** Lowercase without accents, so "srpski", "Srpski" and "Šrpski" all match. */
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function displayNames(locale: string): Intl.DisplayNames | null {
  try {
    return new Intl.DisplayNames([locale], { type: "language" });
  } catch {
    return null;
  }
}

function nameIn(names: Intl.DisplayNames | null, code: string): string {
  try {
    return names?.of(code) ?? "";
  } catch {
    return "";
  }
}

type Row = { language: Language; localized: string; search: string };

/**
 * Searchable list of every language with its flag on the right. Each language
 * is shown by its own name, with its name in the current language under it,
 * and can be found by either (or by its English name).
 */
export function LanguageList({
  onSelect,
  autoFocus,
  className,
  listClassName,
}: {
  onSelect: (code: LanguageCode) => void;
  autoFocus?: boolean;
  className?: string;
  listClassName?: string;
}) {
  const t = useTranslations("locale");
  const current = useLocale();
  const [query, setQuery] = useState("");

  const rows = useMemo<Row[]>(() => {
    const local = displayNames(current);
    const english = displayNames("en");
    return LANGUAGES.map((language) => {
      const localized = nameIn(local, language.code);
      return {
        language,
        localized: fold(localized) === fold(language.name) ? "" : localized,
        search: fold([language.name, localized, nameIn(english, language.code), language.code].join(" ")),
      };
    }).sort((a, b) => a.language.name.localeCompare(b.language.name, "en"));
  }, [current]);

  const matches = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return rows;
    return rows.filter((row) => words.every((word) => row.search.includes(word)));
  }, [rows, query]);

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <label className="relative block">
        <span className="sr-only">{t("search")}</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && matches[0]) {
              event.preventDefault();
              onSelect(matches[0].language.code);
            }
          }}
          placeholder={t("search")}
          className="h-10 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-sm placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
        />
      </label>

      <div className={cn("mt-1.5 min-h-0 overflow-y-auto overscroll-contain", listClassName)} role="listbox" aria-label={t("label")} dir="ltr">
        {matches.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">{t("noResults")}</p>
        ) : (
          matches.map(({ language, localized }) => {
            const selected = language.code === current;
            return (
              <button
                key={language.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onSelect(language.code)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                  selected && "bg-muted",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span lang={language.code} dir="auto" className="block truncate font-medium">
                    {language.name}
                  </span>
                  {localized && (
                    <span lang={current} dir="auto" className="block truncate text-xs text-muted-foreground">
                      {localized}
                    </span>
                  )}
                </span>
                {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <Flag flag={language.flag} className="text-lg" />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
