import localFont from "next/font/local";

/**
 * Realt Display: our own caps-only typeface drawn after the REALT AI wordmark
 * (an A without a crossbar, an E of three bars, an R with a small square at
 * its foot). Covers A–Z, digits, basic punctuation and (since Dec 2026) every
 * accented Latin capital the site's languages use (Đ, Š, Č, Ł, Ø, Vietnamese …), drawn
 * from the same strokes. Other alphabets (Cyrillic, Greek, Arabic …) use the system font.
 */
export const introFont = localFont({
  src: "./fonts/realt-display.woff",
  display: "swap",
  // Letters the font lacks (other alphabets, more accents) come from the system font.
  fallback: ["system-ui", "sans-serif"],
  // No size-adjusted fallback: Next would scale the system font up to match this very wide
  // typeface, which made letters from other alphabets look far too big next to ours.
  adjustFontFallback: false,
});
