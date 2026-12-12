import localFont from "next/font/local";

/**
 * Realt Display: our own caps-only typeface drawn after the REALT AI wordmark
 * (an A without a crossbar, an E of three bars, an R with a small square at
 * its foot). Covers A–Z, Å, Ä, Ö, É, Ü, digits and basic punctuation.
 */
export const introFont = localFont({
  src: "./fonts/realt-display.woff",
  display: "swap",
  // Letters the font lacks (other alphabets, more accents) come from the system font.
  fallback: ["system-ui", "sans-serif"],
});
