import type { ReactNode } from "react";

/**
 * The most important words in the homepage's grey body texts (marked <b>…</b> in messages):
 * bold, and glowing softly in dark mode. Use with t.rich(key, { b: highlight }).
 */
export function highlight(chunks: ReactNode) {
  return (
    <strong className="font-semibold text-foreground dark:[text-shadow:0_0_8px_rgba(255,255,255,0.65),0_0_20px_rgba(255,255,255,0.3)]">
      {chunks}
    </strong>
  );
}
