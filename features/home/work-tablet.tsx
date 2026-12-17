"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, FileText, Home, MessagesSquare, Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * A tablet on the estate agent's desk showing Realt AI Work in a client
 * meeting: the agent types what the client wants, Work picks the best of the
 * office's own homes and the report goes off to the client.
 *
 * Plays when scrolled into view and starts over after a pause. People who
 * prefer less motion see the finished meeting.
 */

const STAGE_WIDTH = 900;
const STAGE_HEIGHT = 640;

const LISTINGS = [
  { key: "one", image: "/images/hero/modern-house.jpg", score: 92 },
  { key: "two", image: "/images/hero/row-houses.jpg", score: 84 },
  { key: "three", image: "/images/hero/townhouses.jpg", score: 76 },
] as const;

/** 0 empty, 1 request sent, 2 answer, 3–5 homes, 6 report button, 7 report sent. */
const LAST_STEP = 7;

type Shown = { step: number; draft: string; typing: boolean };

function useMeeting(start: boolean, still: boolean, request: string): Shown {
  const [shown, setShown] = useState<Shown>({ step: still ? LAST_STEP : 0, draft: "", typing: false });

  useEffect(() => {
    if (still) {
      setShown({ step: LAST_STEP, draft: "", typing: false });
      return;
    }
    if (!start) {
      // Off screen: start from an empty chat next time it comes into view.
      setShown({ step: 0, draft: "", typing: false });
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
        setShown({ step: 0, draft: "", typing: false });
        await wait(800);
        for (let n = 1; n <= request.length && !cancelled; n++) {
          setShown({ step: 0, draft: request.slice(0, n), typing: false });
          await wait(40);
        }
        await wait(400);
        setShown({ step: 1, draft: "", typing: true });
        await wait(1300);
        setShown({ step: 2, draft: "", typing: false });
        for (let step = 3; step <= 6 && !cancelled; step++) {
          await wait(step === 3 ? 700 : 500);
          setShown({ step, draft: "", typing: false });
        }
        await wait(1400);
        setShown({ step: LAST_STEP, draft: "", typing: false });
        await wait(6000);
      }
    };
    void play();
    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [start, still, request]);

  return shown;
}

function Ring({ score }: { score: number }) {
  const size = 44;
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  return (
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
        strokeDashoffset={circumference * (1 - score / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="700" fill="#111">
        {score}%
      </text>
    </svg>
  );
}

export function WorkTablet({ className }: { className?: string }) {
  const t = useTranslations("home.work.tablet");
  const boxRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [seen, setSeen] = useState(false);
  // Always plays: the meeting is the point of this section.
  const still = false;
  const [request] = useState(() => t("request"));

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const resize = new ResizeObserver(() => setScale(box.clientWidth / STAGE_WIDTH));
    resize.observe(box);
    // Plays while on screen; stops and resets once it has left the screen completely.
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio >= 0.3) setSeen(true);
        else if (!entry.isIntersecting) setSeen(false);
      },
      { threshold: [0, 0.3] },
    );
    view.observe(box);
    return () => {
      resize.disconnect();
      view.disconnect();
    };
  }, []);

  const shown = useMeeting(seen, still, request);

  useEffect(() => {
    const list = endRef.current?.parentElement;
    if (list) list.scrollTop = list.scrollHeight;
  }, [shown]);

  const nav = [
    { key: "meeting", icon: MessagesSquare, active: true },
    { key: "listings", icon: Home, active: false },
    { key: "reports", icon: FileText, active: false },
  ] as const;

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={t("label")}
      className={cn("motion-ok relative w-full", className)}
      style={{ aspectRatio: `${STAGE_WIDTH} / ${STAGE_HEIGHT}` }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT, transform: `scale(${scale})` }}
        aria-hidden="true"
      >
        {/* Soft light behind the tablet. */}
        <div className="absolute inset-x-16 inset-y-10 rounded-full bg-neutral-400/20 blur-3xl dark:bg-white/5" />

        {/* Tablet in landscape: thin even bezel and a camera dot. */}
        <div className="absolute inset-0 rounded-[38px] bg-neutral-900 p-[16px] shadow-2xl ring-1 ring-neutral-600">
          <span className="absolute top-1/2 left-[6px] h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-neutral-700" />
          <div className="flex h-full overflow-hidden rounded-[24px] bg-white text-neutral-900">
            {/* Sidebar */}
            <div className="flex w-48 shrink-0 flex-col border-r border-neutral-100 bg-neutral-50 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/work/nekreta-work-wordmark.png" alt="" className="h-9 w-auto self-start" />
              <p className="mt-3 truncate text-[11px] text-neutral-500">{t("office")}</p>
              <div className="mt-6 flex flex-col gap-1">
                {nav.map(({ key, icon: Icon, active }) => (
                  <span
                    key={key}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px]",
                      active ? "bg-white font-semibold text-neutral-900 shadow-sm" : "text-neutral-500",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t(`nav.${key}`)}
                  </span>
                ))}
              </div>
            </div>

            {/* Meeting */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-3">
                <span className="text-[13px] font-semibold">{t("nav.meeting")}</span>
                <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-medium text-neutral-600">
                  {t("onlyOurs")}
                </span>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-6 pt-5 pb-3">
                {shown.step >= 1 && (
                  <p className="max-w-[78%] self-end rounded-2xl bg-neutral-900 px-3.5 py-2.5 text-[13px] leading-snug text-white">
                    {request}
                  </p>
                )}
                {shown.typing && (
                  <div className="flex gap-1 self-start rounded-2xl bg-neutral-100 px-3 py-2.5">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400"
                        style={{ animationDelay: `${dot * 120}ms` }}
                      />
                    ))}
                  </div>
                )}
                {shown.step >= 2 && (
                  <p className="max-w-[78%] self-start rounded-2xl bg-neutral-100 px-3.5 py-2.5 text-[13px] leading-snug">
                    {t("found")}
                  </p>
                )}
                {LISTINGS.map(({ key, image, score }, index) =>
                  shown.step >= 3 + index ? (
                    <div
                      key={key}
                      className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-sm animate-[count-in_0.4s_ease-out]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image} alt="" className="h-12 w-16 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold">{t(`listings.${key}.title`)}</p>
                        <p className="truncate text-[11px] text-neutral-500">{t(`listings.${key}.facts`)}</p>
                      </div>
                      <Ring score={score} />
                    </div>
                  ) : null,
                )}
                {shown.step >= 6 && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-[12px] font-semibold transition-colors",
                      shown.step >= LAST_STEP ? "bg-emerald-50 text-emerald-700" : "bg-neutral-900 text-white",
                    )}
                  >
                    {shown.step >= LAST_STEP ? <Check className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                    {shown.step >= LAST_STEP ? t("sent") : t("send")}
                  </span>
                )}
                <div ref={endRef} />
              </div>

              {/* The text box the agent types in. */}
              <div className="px-6 pb-5">
                <div className="flex items-center gap-3 rounded-[22px] border border-neutral-200 bg-white px-4 py-2.5 shadow-sm">
                  <p className="min-h-[1.4em] flex-1 truncate text-[13px]">
                    {shown.draft || <span className="text-neutral-400">{t("placeholder")}</span>}
                    {shown.draft && (
                      <span className="ml-px inline-block h-3.5 w-px animate-pulse bg-neutral-900 align-middle" />
                    )}
                  </p>
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                      shown.draft ? "bg-neutral-900" : "bg-neutral-300",
                    )}
                  >
                    <ArrowUp className="h-3.5 w-3.5 text-white" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
