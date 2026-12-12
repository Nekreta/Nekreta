"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bookmark, Briefcase, Bus, Dumbbell, House, Share2, ShoppingBasket, Trees, Users } from "lucide-react";
import { useTranslations } from "next-intl";

import { introFont } from "@/features/home/intro-font";
import { cn } from "@/lib/utils";

/**
 * Two things the rest of the page doesn't show: exploring the area around a
 * home on a map, and the decision report you end up with. Each one is a large
 * always-open spotlight that plays a short animation when scrolled into view.
 */

/** Becomes true once the element has been scrolled into view (or at once with reduced motion). */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSeen(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const view = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          view.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    view.observe(el);
    return () => view.disconnect();
  }, []);
  return [ref, seen] as const;
}

function appear(on: boolean, delay = 0) {
  return {
    className: cn(
      "transition-all duration-500 ease-out motion-reduce:transition-none",
      on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
    ),
    style: { transitionDelay: on ? `${delay}ms` : "0ms" },
  };
}

/** The same light screen in a dark frame as elsewhere on the page. */
function Screen({ children, label, tall }: { children: ReactNode; label: string; tall?: boolean }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="overflow-hidden rounded-[28px] bg-neutral-900 p-2.5 shadow-2xl ring-1 ring-neutral-700"
    >
      <div aria-hidden="true" className={cn(
          "relative overflow-hidden rounded-[20px] bg-white text-neutral-900",
          tall ? "aspect-square sm:aspect-[6/5]" : "aspect-[4/3]",
        )}>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Area map                                                            */
/* ------------------------------------------------------------------ */

const HOME = { x: 50, y: 55 };
const PLACES = [
  { key: "work", icon: Briefcase, x: 18, y: 24, minutes: 22, path: "M50 55 C 42 44, 30 38, 18 24" },
  { key: "gym", icon: Dumbbell, x: 82, y: 30, minutes: 6, path: "M50 55 C 60 48, 72 40, 82 30" },
  { key: "friends", icon: Users, x: 70, y: 84, minutes: 15, path: "M50 55 C 56 66, 62 76, 70 84" },
] as const;
const SPOTS = [
  { icon: ShoppingBasket, x: 36, y: 64 },
  { icon: Trees, x: 28, y: 78 },
  { icon: Bus, x: 60, y: 42 },
  { icon: ShoppingBasket, x: 88, y: 60 },
] as const;

function AreaMap({ on }: { on: boolean }) {
  const t = useTranslations("home.features");
  const min = t("visual.minutes");
  return (
    <>
      {/* Map: soft land, a park, water and streets, in the calm style of the app's map. */}
      <svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <rect width="100" height="75" fill="#f3f1ec" />
        <path d="M-5 58 C 15 52, 25 66, 40 62 S 60 70, 70 75 L -5 75 Z" fill="#d6ead2" />
        <path d="M78 -5 C 74 20, 92 30, 88 50 S 96 70, 105 75 L 105 -5 Z" fill="#cfe3f1" />
        <g stroke="#ffffff" strokeLinecap="round" fill="none">
          <path d="M-5 30 L 105 22" strokeWidth="3.2" />
          <path d="M30 -5 L 38 80" strokeWidth="3.2" />
          <path d="M-5 48 C 30 44, 60 50, 105 40" strokeWidth="2.2" />
          <path d="M58 -5 L 62 80" strokeWidth="2.2" />
          <path d="M10 -5 L 22 80" strokeWidth="1.4" />
          <path d="M-5 66 L 105 60" strokeWidth="1.4" />
          <path d="M45 -5 L 47 80" strokeWidth="1.2" />
          <path d="M-5 12 L 105 8" strokeWidth="1.2" />
        </g>
      </svg>

      {/* Routes from the home to each place, drawn in when the spotlight comes into view. */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {PLACES.map(({ key, path }, i) => (
          <path
            key={key}
            d={path}
            fill="none"
            stroke="#111"
            strokeWidth="0.8"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={on ? 0 : 1}
            className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
            style={{ transitionDelay: on ? `${300 + i * 250}ms` : "0ms" }}
          />
        ))}
      </svg>

      {/* Things around the corner. */}
      {SPOTS.map(({ icon: Icon, x, y }, i) => {
        const a = appear(on, 900 + i * 120);
        return (
          <span
            key={`${x}-${y}`}
            className={cn(
              "absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-600 shadow ring-1 ring-black/5",
              a.className,
            )}
            style={{ left: `${x}%`, top: `${y}%`, ...a.style }}
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
        );
      })}

      {/* Places with travel times. */}
      {PLACES.map(({ key, icon: Icon, x, y, minutes }, i) => {
        const a = appear(on, 900 + i * 250);
        return (
          <span
            key={key}
            className={cn(
              "absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white py-1 pr-3 pl-1 text-[12px] shadow-lg ring-1 ring-black/5",
              a.className,
            )}
            style={{ left: `${x}%`, top: `${y}%`, ...a.style }}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-white">
              <Icon className="h-3.5 w-3.5" />
            </span>
            <b className="font-semibold">{t(`visual.${key}`)}</b>
            <span className="text-neutral-500">
              {minutes} {min}
            </span>
          </span>
        );
      })}

      {/* The home, with a soft pulse. */}
      <span
        className="absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
        style={{ left: `${HOME.x}%`, top: `${HOME.y}%` }}
      >
        <span className="absolute inset-0 rounded-full bg-neutral-900/15 motion-safe:animate-ping" />
        <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 text-white shadow-lg ring-4 ring-white">
          <House className="h-5 w-5" />
        </span>
      </span>

      {/* Filters, as in the app. */}
      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
        {[
          t("spotlight.area.filters.groceries"),
          t("spotlight.area.filters.parks"),
          t("spotlight.area.filters.transit"),
          t("visual.gym"),
        ].map((label, i) => (
          <span
            key={label}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-medium shadow-sm ring-1 ring-black/5",
              i < 3 ? "bg-neutral-900 text-white" : "bg-white text-neutral-700",
            )}
          >
            {label}
          </span>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Decision report                                                     */
/* ------------------------------------------------------------------ */

function Ring({ score, size, on }: { score: number; size: number; on: boolean }) {
  const stroke = size > 50 ? 7 : 4;
  const radius = size / 2 - stroke;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eee" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#111"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={on ? circumference * (1 - score / 100) : circumference}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
      />
      <text
        x="50%"
        y="53%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={size > 50 ? 17 : 10}
        fontWeight="700"
        fill="#111"
      >
        {score}%
      </text>
    </svg>
  );
}

function Report({ on }: { on: boolean }) {
  const t = useTranslations("home.features.spotlight.report.visual");
  const reasons = [
    { key: "pro1", plus: true },
    { key: "pro2", plus: true },
    { key: "pro3", plus: true },
    { key: "con1", plus: false },
  ] as const;
  const top = appear(on, 100);
  const alts = [
    { key: "alt1", image: "/images/hero/row-houses.jpg", score: 81 },
    { key: "alt2", image: "/images/hero/balcony-apartment.jpg", score: 74 },
  ] as const;

  return (
    <div className="flex h-full flex-col">
      {/* Top row as in the real report: wordmark left, save and share right. */}
      <div className="flex items-center justify-between border-b border-neutral-100 px-3 py-3 sm:px-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo-black.png" alt="" className="h-3.5 w-auto" />
        <div className="flex gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] font-medium">
            <Bookmark className="h-3 w-3" />
            {t("save")}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white">
            <Share2 className="h-3 w-3" />
            {t("share")}
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-3 py-3 sm:px-5 sm:py-4">
        <p className={`${introFont.className} text-[15px] tracking-[0.08em] uppercase`}>{t("title")}</p>

        {/* Best match */}
        <div className={cn("flex gap-3 rounded-2xl border border-neutral-200 p-3 sm:gap-4", top.className)} style={top.style}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero/modern-apartment.jpg" alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-24 sm:w-28" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold tracking-wide text-neutral-500 uppercase">{t("bestMatch")}</p>
            <p className="truncate text-[14px] font-semibold">{t("home")}</p>
            <p className="truncate text-[11px] text-neutral-500">{t("facts")}</p>
            <ul className="mt-1.5 space-y-0.5 text-[11px]">
              {reasons.map(({ key, plus }, i) => {
                const a = appear(on, 500 + i * 130);
                return (
                  <li key={key} className={cn(plus ? "" : "text-neutral-500", a.className)} style={a.style}>
                    <span className={cn("mr-1.5 font-semibold", plus ? "text-emerald-600" : "text-neutral-400")}>
                      {plus ? "+" : "−"}
                    </span>
                    {t(key)}
                  </li>
                );
              })}
            </ul>
          </div>
          <Ring score={87} size={62} on={on} />
        </div>

        {/* More good options */}
        <p className="mt-1 text-[10px] font-semibold tracking-wide text-neutral-500 uppercase">{t("more")}</p>
        <div className="grid grid-cols-2 gap-2.5">
          {alts.map(({ key, image, score }, i) => {
            const a = appear(on, 1100 + i * 150);
            return (
              <div
                key={key}
                className={cn("flex items-center gap-2.5 rounded-xl border border-neutral-200 p-2", a.className)}
                style={a.style}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" className="h-10 w-12 shrink-0 rounded-lg object-cover" />
                <p className="min-w-0 flex-1 truncate text-[12px] font-semibold">{t(key)}</p>
                <Ring score={score} size={34} on={on} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Spotlight({
  title,
  text,
  label,
  flip,
  tall,
  children,
}: {
  title: string;
  text: string;
  label: string;
  flip?: boolean;
  tall?: boolean;
  children: (on: boolean) => ReactNode;
}) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <div className={cn("min-w-0", flip && "lg:order-2")}>
        <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">{text}</p>
      </div>
      <div className={cn("min-w-0", flip && "lg:order-1")}>
        <Screen label={label} tall={tall}>
          {children(seen)}
        </Screen>
      </div>
    </div>
  );
}

export function KeyFeatures() {
  const t = useTranslations("home.features");

  return (
    <section aria-labelledby="features-heading">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.35em] text-muted-foreground uppercase">{t("eyebrow")}</p>
          <h2
            id="features-heading"
            className={`${introFont.className} mt-4 text-2xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-4xl`}
          >
            {t("heading")}
          </h2>
        </div>

        <div className="mt-16 space-y-24 sm:space-y-32">
          <Spotlight title={t("spotlight.area.title")} text={t("spotlight.area.text")} label={t("spotlight.area.label")}>
            {(on) => <AreaMap on={on} />}
          </Spotlight>
          <Spotlight
            title={t("spotlight.report.title")}
            text={t("spotlight.report.text")}
            label={t("spotlight.report.label")}
            flip
            tall
          >
            {(on) => <Report on={on} />}
          </Spotlight>
        </div>
        <p className="mt-12 text-center text-xs text-muted-foreground">{t("caption")}</p>
      </div>
    </section>
  );
}
