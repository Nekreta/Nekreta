import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import english from "../messages/en.json";
import { routing } from "./routing";

type Messages = { [key: string]: string | Messages };

/** Fills every text a translation lacks with the English one. */
function withEnglishFallback(base: Messages, translated: Messages): Messages {
  const result: Messages = { ...base };
  for (const [key, value] of Object.entries(translated)) {
    const fallback = base[key];
    result[key] =
      typeof value === "object" && typeof fallback === "object" ? withEnglishFallback(fallback, value) : value;
  }
  return result;
}

async function loadMessages(locale: string): Promise<Messages | null> {
  try {
    return (await import(`../messages/${locale}.json`)).default as Messages;
  } catch {
    // Not translated yet: the whole site is shown in English.
    return null;
  }
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  if (locale === routing.defaultLocale) return { locale, messages: english };

  const translated = await loadMessages(locale);
  return {
    locale,
    messages: translated
      ? (withEnglishFallback(english as unknown as Messages, translated) as unknown as typeof english)
      : english,
  };
});
