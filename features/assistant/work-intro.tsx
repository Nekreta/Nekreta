"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Logo } from "@/components/logo";

import { CHAT_SWITCH_KEY, removeChatSwitchOverlay } from "./chat-switch";
import type { ChatAudience } from "./composer-menu";

// Timeline: REALT AI sharpens in -> (estate agents: WORK builds letter by
// letter -> the tagline slides in) -> everything fades -> the chat shows.
const HOLD_MS = 3400;
/** Home seekers only see REALT AI, so their intro is shorter. */
const SEEKER_HOLD_MS = 2200;
const CONTENT_FADE_MS = 700;
const REVEAL_MS = 1100;

type Phase = "in" | "out" | "reveal" | "done";

/** sessionStorage key prefix; the intro is marked seen per audience for the browser tab. */
const INTRO_SEEN_PREFIX = "realtai.chatIntro.";

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 6 } as const;

/**
 * "WORK" drawn in the same geometric, open style as the REALT AI wordmark
 * (the R has the same detached foot). Each letter animates in on its own.
 */
function WorkWordmark({ className, animated = true }: { className?: string; animated?: boolean }) {
  const letters = [
    <path key="w" d="M3 4 21 56 39 10 57 56 75 4" strokeLinejoin="miter" />,
    <rect key="o" x="111" y="5" width="56" height="50" rx="14" />,
    <g key="r">
      <path d="M210 5h30a12.5 12.5 0 0 1 0 25h-30" />
      <path d="m232 30 26 26" />
      <rect x="203" y="48" width="8" height="8" fill="currentColor" stroke="none" />
    </g>,
    <g key="k">
      <path d="M294 4v52" />
      <path d="M334 4 302 30l32 26" />
    </g>,
  ];
  return (
    <svg viewBox="0 0 340 60" className={className} role="img" aria-label="Work" {...STROKE}>
      {letters.map((letter, index) => (
        <g
          key={index}
          className={animated ? "motion-ok work-letter" : undefined}
          style={animated ? { animationDelay: `${900 + index * 110}ms` } : undefined}
        >
          {letter}
        </g>
      ))}
    </svg>
  );
}

/**
 * Small, still version of the Nekreta Work intro (REALT AI, then WORK and
 * "For estate agents" under it), used at the top of the agents' chat menu.
 */
export function WorkLockup({ className, size = "sm" }: { className?: string; size?: "sm" | "md" }) {
  const t = useTranslations("assistant");
  const md = size === "md";
  return (
    <span className={`inline-flex flex-col items-center gap-1.5 ${className ?? ""}`}>
      <Logo className={md ? "h-4 sm:h-5" : "h-4"} />
      <span className="flex items-end gap-2">
        <WorkWordmark animated={false} className={`${md ? "h-2.5 sm:h-3" : "h-2.5"} w-auto text-foreground/70`} />
        <span
          className={`-mr-[0.22em] whitespace-nowrap ${md ? "text-[0.55rem] sm:text-[0.65rem]" : "text-[0.55rem]"} font-medium uppercase leading-none tracking-[0.22em] text-muted-foreground`}
        >
          {t("workTagline")}
        </span>
      </span>
    </span>
  );
}

/**
 * Full-screen intro shown when someone opens the chat. Home seekers see
 * REALT AI; estate agents (Nekreta Work) see REALT AI, then WORK under it,
 * then "For estate agents" next to WORK. Black with a white logo in dark
 * mode, white with a black logo in light mode. Click anywhere to skip.
 */
export function ChatIntro({ audience }: { audience: ChatAudience }) {
  const t = useTranslations("assistant");
  const [phase, setPhase] = useState<Phase>("in");
  const work = audience === "broker";
  const decision = useRef<"show" | "skip" | null>(null);
  const [instant, setInstant] = useState(false);

  // Decided before the first paint: the intro plays once per browser tab and audience.
  // Going to settings and back to the chat doesn't play it again. Reading the flag
  // in a ref keeps this correct under React's double-running of effects in development.
  useLayoutEffect(() => {
    if (decision.current === null) {
      const key = `${INTRO_SEEN_PREFIX}${audience}`;
      let seen = false;
      let switched = false;
      try {
        seen = window.sessionStorage.getItem(key) !== null;
        window.sessionStorage.setItem(key, "1");
        // Coming from the other chat (seekers <-> Nekreta Work): always play,
        // starting fully covered because the screen has just faded out.
        switched = window.sessionStorage.getItem(CHAT_SWITCH_KEY) !== null;
        window.sessionStorage.removeItem(CHAT_SWITCH_KEY);
      } catch {
        seen = false;
      }
      decision.current = seen && !switched ? "skip" : "show";
      if (switched) setInstant(true);
    }
    if (decision.current === "skip") setPhase("done");
    // This page's intro (or the chat itself) is now in place: drop the fade cover.
    removeChatSwitchOverlay();
  }, [audience]);

  useEffect(() => {
    if (decision.current !== "show") return;
    const hold = work ? HOLD_MS : SEEKER_HOLD_MS;
    const out = window.setTimeout(() => setPhase("out"), hold);
    const reveal = window.setTimeout(() => setPhase("reveal"), hold + CONTENT_FADE_MS);
    const done = window.setTimeout(() => setPhase("done"), hold + CONTENT_FADE_MS + REVEAL_MS);
    return () => {
      window.clearTimeout(out);
      window.clearTimeout(reveal);
      window.clearTimeout(done);
    };
  }, [work]);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={work ? `Nekreta Work – ${t("workTagline")}` : "Nekreta"}
      onClick={() => setPhase("reveal")}
      className={`motion-ok welcome-overlay fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-background px-6 text-foreground ${
        phase === "reveal" ? "welcome-reveal" : ""
      } ${instant ? "welcome-instant" : ""}`}
    >
      <div className={`motion-ok welcome-content work-glow inline-flex flex-col items-center gap-3 text-center sm:gap-5 ${phase === "in" ? "" : "welcome-content-out"}`}>
        <div className="motion-ok work-logo-in">
          <Logo className="h-9 sm:h-16" />
        </div>
        {work && (
          <div className="flex flex-wrap items-end justify-center gap-x-4 gap-y-2 sm:gap-x-7">
            <WorkWordmark className="h-5 w-auto text-foreground/70 sm:h-9" />
            <span className="motion-ok work-tagline-in -mr-[0.22em] whitespace-nowrap text-sm font-medium uppercase leading-none tracking-[0.22em] text-muted-foreground sm:text-2xl">
              {t("workTagline")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
