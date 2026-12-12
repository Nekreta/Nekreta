import { defineRouting } from "next-intl/routing";

import { LANGUAGES } from "./languages";

/**
 * English is the default language and gets no URL prefix (realt.ai/assistant);
 * every other language lives under its code (/sv, /de, /sr-Cyrl). Everyone
 * starts in English and switches with the language menu in the header.
 * Browser-language detection is off on purpose: the default stays English
 * until the visitor chooses otherwise.
 *
 * The list of languages, their names and flags lives in i18n/languages.ts.
 * Texts live in messages/<code>.json; anything a language lacks is shown in
 * English (see i18n/request.ts).
 */
export const routing = defineRouting({
  locales: LANGUAGES.map((language) => language.code),
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];
