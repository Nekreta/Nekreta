"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Link2, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * A laptop and a phone side by side (or the phone alone, with `phoneOnly`), both showing Nekreta in light mode with
 * the same conversation: what is typed on the phone shows up on the laptop at
 * the same moment. It ends with Nekreta letting slip that the app is coming.
 *
 * Plays when scrolled into view and starts over after a pause. It plays even
 * when the computer asks for less motion, because it is the point of the section.
 */

type Line =
  | { from: "ai"; key: "q1" | "q2" | "found" | "app" }
  | { from: "you"; key: "a1" | "a2" }
  | { from: "match" };

const SCRIPT: Line[] = [
  { from: "ai", key: "q1" },
  { from: "you", key: "a1" },
  { from: "ai", key: "q2" },
  { from: "you", key: "a2" },
  { from: "ai", key: "found" },
  { from: "match" },
  { from: "ai", key: "app" },
];

/** The design is drawn at this size and scaled to fit. */
const STAGE_WIDTH = 990;
const STAGE_HEIGHT = 620;
/** On a phone screen only the phone is shown, larger: this part of the stage. */
/** Where the match card and the sign-up line in the last message lead. */
const REPORT_HREF = "/";
const WAITLIST_HREF = "#waitlist";

type Shown = { lines: number; typing: boolean; draft: string };

function useConversation(start: boolean, still: boolean, answers: Record<"a1" | "a2", string>): Shown {
  const [shown, setShown] = useState<Shown>({ lines: still ? SCRIPT.length : 0, typing: false, draft: "" });

  useEffect(() => {
    if (still) {
      setShown({ lines: SCRIPT.length, typing: false, draft: "" });
      return;
    }
    if (!start) {
      // Off screen: start from an empty chat next time it comes into view.
      setShown({ lines: 0, typing: false, draft: "" });
      return;
    }
    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, ms));
      });

    const play = async () => {
      while (!cancelled) {
        setShown({ lines: 0, typing: false, draft: "" });
        await wait(700);
        for (let i = 0; i < SCRIPT.length && !cancelled; i++) {
          const line = SCRIPT[i]!;
          if (line.from === "you") {
            // Typed letter by letter in the phone's text box, then sent.
            const text = answers[line.key];
            for (let n = 1; n <= text.length && !cancelled; n++) {
              setShown({ lines: i, typing: false, draft: text.slice(0, n) });
              await wait(65);
            }
            await wait(350);
            setShown({ lines: i + 1, typing: false, draft: "" });
            await wait(500);
          } else {
            setShown({ lines: i, typing: true, draft: "" });
            await wait(line.from === "match" ? 600 : 1100);
            setShown({ lines: i + 1, typing: false, draft: "" });
            await wait(line.from === "ai" && line.key === "app" ? 6000 : 900);
          }
        }
      }
    };
    void play();
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [start, still, answers]);

  return shown;
}

function MatchCard({ compact }: { compact: boolean }) {
  const t = useTranslations("home.showcase");
  const size = compact ? 40 : 46;
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  return (
    <a
      href={REPORT_HREF}
      className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-sm transition-colors hover:bg-neutral-50"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hero/modern-apartment.jpg"
        alt=""
        className={cn("shrink-0 rounded-xl object-cover", compact ? "h-11 w-14" : "h-14 w-20")}
      />
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold tracking-wide text-neutral-500 uppercase">{t("bestMatch")}</p>
        <p className={cn("truncate font-semibold text-neutral-900", compact ? "text-[13px]" : "text-[14px]")}>
          {t("home")}
        </p>
        <p className="truncate text-[12px] text-neutral-500">{t("homeFacts")}</p>
        <p className="mt-1 text-[12px] font-medium text-neutral-900 underline underline-offset-2">{t("report")}</p>
      </div>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e5e5" strokeWidth="4" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#111"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * 0.13}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text
          x="50%"
          y="54%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={compact ? 11 : 12}
          fontWeight="700"
          fill="#111"
        >
          87%
        </text>
      </svg>
    </a>
  );
}

function Chat({ shown, compact, answers }: { shown: Shown; compact: boolean; answers: Record<"a1" | "a2", string> }) {
  const t = useTranslations("home.showcase");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = endRef.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [shown]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-neutral-900">
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden",
          compact ? "px-3 pt-3 pb-2" : "px-8 pt-6 pb-3",
        )}
      >
        <p className="self-center text-[12px] text-neutral-500">{t("today")}</p>
        {SCRIPT.slice(0, shown.lines).map((line, i) => {
          if (line.from === "match") return <MatchCard key={i} compact={compact} />;
          const mine = line.from === "you";
          const text = mine ? answers[line.key] : t(`lines.${line.key}`);
          const isApp = line.from === "ai" && line.key === "app";
          return (
            <div key={i} className={cn("flex flex-col gap-1.5", mine ? "items-end" : "items-start")}>
              <p
                className={cn(
                  "leading-snug",
                  compact ? "text-[12px]" : "text-[14px]",
                  mine ? "max-w-[82%] rounded-2xl bg-neutral-100 px-3 py-2 text-neutral-900" : "max-w-[92%] text-neutral-900",
                )}
              >
                {text}
              </p>
              {isApp && (
                <a
                  href={WAITLIST_HREF}
                  className={cn("font-medium text-neutral-900 underline underline-offset-2", compact ? "text-[12px]" : "text-[13px]")}
                >
                  {t("waitlist")}
                </a>
              )}
            </div>
          );
        })}
        {shown.typing && (
          <div className="flex gap-1 self-start rounded-2xl bg-neutral-100 px-3 py-2.5" aria-hidden="true">
            {[0, 1, 2].map((d) => (
              <span
                key={d}
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400"
                style={{ animationDelay: `${d * 120}ms` }}
              />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>
      {/* The text box, as in the real chat. */}
      <div className={cn(compact ? "px-2.5 pb-3" : "px-8 pb-5")}>
        <div className="rounded-[22px] border border-neutral-200 bg-white px-3 pt-2 pb-2 shadow-sm">
          <p className={cn("min-h-[1.4em] text-neutral-900", compact ? "text-[12px]" : "text-[14px]")}>
            {shown.draft || <span className="text-neutral-400">{t("placeholder")}</span>}
            {shown.draft && <span className="ml-px inline-block h-3 w-px animate-pulse bg-neutral-900 align-middle" />}
          </p>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-200">
              <Plus className="h-3 w-3 text-neutral-600" />
            </span>
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full",
                shown.draft ? "bg-neutral-900" : "bg-neutral-300",
              )}
            >
              <ArrowUp className="h-3 w-3 text-white" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Synced({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[12px] font-medium text-emerald-700">
      <Link2 className="h-3 w-3" />
      {label}
    </span>
  );
}

/** The phone alone (used on phones next to the text): 248 x 500 plus its shadow. */
const PHONE_WIDTH = 248;
const PHONE_HEIGHT = 500;

export function DeviceShowcase({ className, phoneOnly = false }: { className?: string; phoneOnly?: boolean }) {
  const stageWidth = phoneOnly ? PHONE_WIDTH : STAGE_WIDTH;
  const stageHeight = phoneOnly ? PHONE_HEIGHT : STAGE_HEIGHT;
  const t = useTranslations("home.showcase");
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [seen, setSeen] = useState(false);
  // Always plays: the conversation is the point of this section.
  const still = false;
  const [answers] = useState(() => ({ a1: t("lines.a1"), a2: t("lines.a2") }));

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const resize = new ResizeObserver(() => {
      // Laptop and phone are always shown together; the stage just scales to fit.
      setScale(box.clientWidth / stageWidth);
    });
    resize.observe(box);
    // Plays while on screen; stops and resets once it has left the screen completely.
    const view = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.intersectionRatio >= 0.3) setSeen(true);
      else if (!entry.isIntersecting) setSeen(false);
    }, { threshold: [0, 0.3] });
    view.observe(box);
    return () => {
      resize.disconnect();
      view.disconnect();
    };
  }, [stageWidth]);

  const shown = useConversation(seen, still, answers);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={t("label")}
      className={cn("motion-ok relative w-full", className)}
      style={{ aspectRatio: `${stageWidth} / ${stageHeight}` }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          width: stageWidth,
          height: stageHeight,
          transform: `scale(${scale})`,
        }}
        aria-hidden="true"
      >
        {!phoneOnly && (
          <>
            {/* Soft light behind the devices. */}
            <div className={cn("absolute inset-x-10 top-16 bottom-6 rounded-full bg-white/10 blur-3xl dark:bg-white/5")} />

            {/* Laptop: screen, thin bezel, and an aluminium base. */}
            <div className="absolute top-5 left-0" style={{ width: 760 }}>
              <div className="rounded-t-[22px] rounded-b-md bg-neutral-900 p-[11px] shadow-2xl ring-1 ring-neutral-700">
                <div className="relative flex h-[452px] overflow-hidden rounded-[10px] bg-white">
                  <span className="absolute top-0 left-1/2 z-10 h-3.5 w-24 -translate-x-1/2 rounded-b-lg bg-neutral-900" />
                  {/* Sidebar, as in the real chat. */}
                  <div className="flex w-44 shrink-0 flex-col gap-2 border-r border-neutral-100 bg-neutral-50 p-3 pt-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/nekreta-logo-black.png" alt="" className="mb-2 h-3.5 w-auto self-start" />
                    <span className="rounded-lg bg-white px-2 py-1.5 text-[12px] font-medium text-neutral-800 shadow-sm">
                      {t("newSearch")}
                    </span>
                    <span className="mt-2 text-[12px] font-semibold tracking-wide text-neutral-500 uppercase">
                      {t("history")}
                    </span>
                    <span className="truncate rounded-lg px-2 py-1 text-[12px] text-neutral-600">{t("lines.a1")}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-2.5">
                      <span className="text-[12px] font-semibold text-neutral-800">Nekreta Assistant</span>
                      <Synced label={t("syncedPhone")} />
                    </div>
                    <div className="min-h-0 flex-1">
                      <Chat shown={shown} compact={false} answers={answers} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative mx-auto -mt-px h-4 w-[860px] -translate-x-[50px] rounded-b-2xl bg-gradient-to-b from-neutral-300 to-neutral-400 shadow-lg">
                <span className="absolute top-0 left-1/2 h-1.5 w-28 -translate-x-1/2 rounded-b-lg bg-neutral-400/80" />
              </div>
            </div>
          </>
        )}

        {/* Phone in front, to the right. */}
        <div
          className={cn(
            "absolute h-[500px] w-[248px] rounded-[46px] bg-neutral-900 p-[9px] shadow-2xl ring-1 ring-neutral-600",
            phoneOnly ? "top-0 left-0" : "top-[118px] right-0",
          )}
        >
          <div className="relative flex h-full flex-col overflow-hidden rounded-[38px] bg-white">
            <span className="absolute top-2.5 left-1/2 z-10 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-neutral-900" />
            <div className="flex items-center justify-between px-6 pt-3 text-[10px] font-semibold text-neutral-900">
              <span>9:41</span>
              <span className="tracking-tighter">●●● ▰</span>
            </div>
            <div className="flex items-center justify-between px-3.5 pt-4 pb-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/brand/realt-mark-light-mode.png" alt="" className="h-5 w-5" />
              <Synced label={t("syncedLaptop")} />
            </div>
            <div className="min-h-0 flex-1">
              <Chat shown={shown} compact answers={answers} />
            </div>
            <span className="mx-auto mb-2 h-1 w-24 rounded-full bg-neutral-900" />
          </div>
        </div>
      </div>
    </div>
  );
}
