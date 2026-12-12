/**
 * Every language the site can be shown in, as it appears in the language menu.
 *
 * - `code` is the URL prefix (/de, /sr-Cyrl) and the next-intl locale.
 * - `name` is the language's own name. Languages written in more than one
 *   alphabet are listed once per alphabet, the second one with its alphabet in
 *   brackets in that language, e.g. "Srpski" and "Српски (ћирилица)".
 * - `flag` is a flag-icons code (see node_modules/flag-icons) or `custom:<file>`
 *   for a flag in public/flags/ that flag-icons doesn't have.
 * - `dir: "rtl"` for languages written right to left.
 *
 * Kosovo is deliberately not included (company decision, Nov 2026).
 *
 * A language without its own file in messages/ still works: every text it
 * lacks is shown in English (see i18n/request.ts). When a language gets a
 * complete translation, add its code to TRANSLATED_LOCALES so it is
 * pre-rendered and listed for search engines.
 */
export const LANGUAGES = [
  // Nordic
  { code: "en", name: "English", flag: "gb" },
  { code: "sv", name: "Svenska", flag: "se" },
  { code: "nb", name: "Norsk bokmål", flag: "no" },
  { code: "nn", name: "Norsk nynorsk", flag: "no" },
  { code: "da", name: "Dansk", flag: "dk" },
  { code: "fi", name: "Suomi", flag: "fi" },
  { code: "is", name: "Íslenska", flag: "is" },
  { code: "fo", name: "Føroyskt", flag: "fo" },
  { code: "se", name: "Davvisámegiella", flag: "custom:sami" },
  { code: "kl", name: "Kalaallisut", flag: "gl" },

  // Western and Southern Europe
  { code: "de", name: "Deutsch", flag: "de" },
  { code: "nl", name: "Nederlands", flag: "nl" },
  { code: "fy", name: "Frysk", flag: "nl" },
  { code: "lb", name: "Lëtzebuergesch", flag: "lu" },
  { code: "fr", name: "Français", flag: "fr" },
  { code: "es", name: "Español", flag: "es" },
  { code: "ca", name: "Català", flag: "es-ct" },
  { code: "eu", name: "Euskara", flag: "es-pv" },
  { code: "gl", name: "Galego", flag: "es-ga" },
  { code: "pt", name: "Português", flag: "pt" },
  { code: "pt-BR", name: "Português (Brasil)", flag: "br" },
  { code: "it", name: "Italiano", flag: "it" },
  { code: "mt", name: "Malti", flag: "mt" },
  { code: "ga", name: "Gaeilge", flag: "ie" },
  { code: "cy", name: "Cymraeg", flag: "gb-wls" },
  { code: "gd", name: "Gàidhlig", flag: "gb-sct" },

  // Central and Eastern Europe, the Balkans and the Baltics
  { code: "pl", name: "Polski", flag: "pl" },
  { code: "cs", name: "Čeština", flag: "cz" },
  { code: "sk", name: "Slovenčina", flag: "sk" },
  { code: "hu", name: "Magyar", flag: "hu" },
  { code: "ro", name: "Română", flag: "ro" },
  { code: "bg", name: "Български", flag: "bg" },
  { code: "el", name: "Ελληνικά", flag: "gr" },
  { code: "sq", name: "Shqip", flag: "al" },
  { code: "mk", name: "Македонски", flag: "mk" },
  { code: "sr-Latn", name: "Srpski", flag: "rs" },
  { code: "sr-Cyrl", name: "Српски (ћирилица)", flag: "rs" },
  { code: "hr", name: "Hrvatski", flag: "hr" },
  { code: "bs-Latn", name: "Bosanski", flag: "ba" },
  { code: "bs-Cyrl", name: "Босански (ћирилица)", flag: "ba" },
  { code: "cnr-Latn", name: "Crnogorski", flag: "me" },
  { code: "cnr-Cyrl", name: "Црногорски (ћирилица)", flag: "me" },
  { code: "sl", name: "Slovenščina", flag: "si" },
  { code: "uk", name: "Українська", flag: "ua" },
  { code: "be", name: "Беларуская", flag: "by" },
  { code: "be-Latn", name: "Biełaruskaja (łacinka)", flag: "by" },
  { code: "ru", name: "Русский", flag: "ru" },
  { code: "lt", name: "Lietuvių", flag: "lt" },
  { code: "lv", name: "Latviešu", flag: "lv" },
  { code: "et", name: "Eesti", flag: "ee" },

  // Caucasus and Central Asia
  { code: "ka", name: "ქართული", flag: "ge" },
  { code: "hy", name: "Հայերեն", flag: "am" },
  { code: "az-Latn", name: "Azərbaycanca", flag: "az" },
  { code: "az-Cyrl", name: "Азәрбајҹанҹа (кирил)", flag: "az" },
  { code: "tr", name: "Türkçe", flag: "tr" },
  { code: "kk", name: "Қазақша", flag: "kz" },
  { code: "kk-Latn", name: "Qazaqşa (latyn)", flag: "kz" },
  { code: "uz-Latn", name: "Oʻzbekcha", flag: "uz" },
  { code: "uz-Cyrl", name: "Ўзбекча (кирилл)", flag: "uz" },
  { code: "ky", name: "Кыргызча", flag: "kg" },
  { code: "tg", name: "Тоҷикӣ", flag: "tj" },
  { code: "tk", name: "Türkmençe", flag: "tm" },
  { code: "mn", name: "Монгол", flag: "mn" },

  // Middle East
  { code: "ar", name: "العربية", flag: "sa", dir: "rtl" },
  { code: "he", name: "עברית", flag: "il", dir: "rtl" },
  { code: "fa", name: "فارسی", flag: "ir", dir: "rtl" },
  { code: "prs", name: "دری", flag: "af", dir: "rtl" },
  { code: "ps", name: "پښتو", flag: "af", dir: "rtl" },
  { code: "ku", name: "Kurdî (Kurmancî)", flag: "iq-kr" },
  { code: "ckb", name: "کوردی (سۆرانی)", flag: "iq-kr", dir: "rtl" },

  // South Asia
  { code: "hi", name: "हिन्दी", flag: "in" },
  { code: "ur", name: "اردو", flag: "pk", dir: "rtl" },
  { code: "bn", name: "বাংলা", flag: "bd" },
  { code: "pa", name: "ਪੰਜਾਬੀ", flag: "in" },
  { code: "pa-Arab", name: "پنجابی (شاہ مکھی)", flag: "pk", dir: "rtl" },
  { code: "gu", name: "ગુજરાતી", flag: "in" },
  { code: "mr", name: "मराठी", flag: "in" },
  { code: "ta", name: "தமிழ்", flag: "in" },
  { code: "te", name: "తెలుగు", flag: "in" },
  { code: "kn", name: "ಕನ್ನಡ", flag: "in" },
  { code: "ml", name: "മലയാളം", flag: "in" },
  { code: "or", name: "ଓଡ଼ିଆ", flag: "in" },
  { code: "as", name: "অসমীয়া", flag: "in" },
  { code: "ne", name: "नेपाली", flag: "np" },
  { code: "si", name: "සිංහල", flag: "lk" },
  { code: "sd", name: "سنڌي", flag: "pk", dir: "rtl" },
  { code: "dv", name: "ދިވެހި", flag: "mv", dir: "rtl" },

  // East and Southeast Asia
  { code: "zh-Hans", name: "简体中文", flag: "cn" },
  { code: "zh-Hant", name: "繁體中文", flag: "tw" },
  { code: "ja", name: "日本語", flag: "jp" },
  { code: "ko", name: "한국어", flag: "kr" },
  { code: "vi", name: "Tiếng Việt", flag: "vn" },
  { code: "th", name: "ไทย", flag: "th" },
  { code: "lo", name: "ລາວ", flag: "la" },
  { code: "km", name: "ខ្មែរ", flag: "kh" },
  { code: "my", name: "မြန်မာ", flag: "mm" },
  { code: "id", name: "Bahasa Indonesia", flag: "id" },
  { code: "ms", name: "Bahasa Melayu", flag: "my" },
  { code: "jv", name: "Basa Jawa", flag: "id" },
  { code: "su", name: "Basa Sunda", flag: "id" },
  { code: "fil", name: "Filipino", flag: "ph" },
  { code: "ceb", name: "Cebuano", flag: "ph" },
  { code: "dz", name: "རྫོང་ཁ", flag: "bt" },

  // Africa
  { code: "sw", name: "Kiswahili", flag: "tz" },
  { code: "am", name: "አማርኛ", flag: "et" },
  { code: "ti", name: "ትግርኛ", flag: "er" },
  { code: "om", name: "Afaan Oromoo", flag: "et" },
  { code: "so", name: "Soomaali", flag: "so" },
  { code: "ha", name: "Hausa", flag: "ng" },
  { code: "yo", name: "Yorùbá", flag: "ng" },
  { code: "ig", name: "Igbo", flag: "ng" },
  { code: "zu", name: "isiZulu", flag: "za" },
  { code: "xh", name: "isiXhosa", flag: "za" },
  { code: "af", name: "Afrikaans", flag: "za" },
  { code: "st", name: "Sesotho", flag: "ls" },
  { code: "tn", name: "Setswana", flag: "bw" },
  { code: "sn", name: "chiShona", flag: "zw" },
  { code: "ny", name: "Chichewa", flag: "mw" },
  { code: "rw", name: "Kinyarwanda", flag: "rw" },
  { code: "rn", name: "Ikirundi", flag: "bi" },
  { code: "mg", name: "Malagasy", flag: "mg" },
  { code: "ln", name: "Lingála", flag: "cd" },
  { code: "wo", name: "Wolof", flag: "sn" },

  // The Americas and the Pacific
  { code: "ht", name: "Kreyòl ayisyen", flag: "ht" },
  { code: "qu", name: "Runa Simi", flag: "pe" },
  { code: "gn", name: "Avañeʼẽ", flag: "py" },
  { code: "mi", name: "Te Reo Māori", flag: "nz" },
  { code: "sm", name: "Gagana Sāmoa", flag: "ws" },
  { code: "to", name: "Lea faka-Tonga", flag: "to" },
  { code: "fj", name: "Vosa Vakaviti", flag: "fj" },
] as const satisfies readonly { code: string; name: string; flag: string; dir?: "rtl" }[];

export type LanguageCode = (typeof LANGUAGES)[number]["code"];
export type Language = (typeof LANGUAGES)[number];

/** Languages with a complete translation in messages/. Add a code here when its file is complete. */
export const TRANSLATED_LOCALES: readonly LanguageCode[] = ["en", "sv"];

const BY_CODE = new Map<string, Language>(LANGUAGES.map((language) => [language.code, language]));

export function getLanguage(code: string): Language | undefined {
  return BY_CODE.get(code);
}

export function textDirection(code: string): "ltr" | "rtl" {
  const language = getLanguage(code);
  return language && "dir" in language ? language.dir : "ltr";
}
