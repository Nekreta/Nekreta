"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bookmark, Briefcase, Bus, Dumbbell, House, Share2, ShoppingBasket, Trees, Users } from "lucide-react";
import { useTranslations } from "next-intl";

import { introFont } from "@/features/home/intro-font";
import { highlight } from "@/features/home/highlight";
import { ScrollRise, useCountUp, useLoop } from "@/features/home/motion";
import { cn } from "@/lib/utils";

/**
 * Two things the rest of the page doesn't show: exploring the area around a
 * home on a map, and the decision report you end up with. Each one is a large
 * always-open spotlight that plays a short animation when scrolled into view.
 */

/**
 * True while the element is on screen. It turns false again once the element
 * has left the screen completely, so the animation plays again every time
 * you scroll back to it.
 */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio >= 0.35) setSeen(true);
        else if (!entry.isIntersecting) setSeen(false);
      },
      { threshold: [0, 0.35] },
    );
    view.observe(el);
    return () => view.disconnect();
  }, []);
  return [ref, seen] as const;
}

function appear(on: boolean, delay = 0) {
  return {
    className: cn(
      "transition-all duration-500 ease-out",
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

// Everything on the map (streets, routes, pins) shares one 100x100 grid that
// stretches to the screen, so the routes run exactly along the streets.
const HOME = { x: 50, y: 55 };
const PLACES = [
  { key: "work", icon: Briefcase, x: 18, y: 24, minutes: 22, path: "M50 55 L50 40 L34 40 L34 24 L18 24" },
  { key: "gym", icon: Dumbbell, x: 80, y: 24, minutes: 6, path: "M50 55 L66 55 L66 24 L80 24" },
  { key: "friends", icon: Users, x: 66, y: 86, minutes: 15, path: "M50 55 L50 70 L66 70 L66 86" },
] as const;
const SPOTS = [
  { icon: ShoppingBasket, x: 26, y: 62 },
  { icon: Trees, x: 20, y: 88 },
  { icon: Bus, x: 58, y: 40 },
  { icon: ShoppingBasket, x: 78, y: 62 },
] as const;
// Streets: [path, width in px]. Main streets are wider.
const STREETS = [
  ["M-5 10 L105 10", 6],
  ["M-5 24 L105 24", 12],
  ["M-5 40 L105 40", 8],
  ["M-5 55 L105 55", 12],
  ["M-5 70 L105 70", 8],
  ["M-5 86 L105 86", 6],
  ["M18 -5 L18 105", 7],
  ["M34 -5 L34 105", 12],
  ["M50 -5 L50 105", 9],
  ["M66 -5 L66 105", 12],
  ["M82 -5 L82 105", 6],
] as const;

/**
 * A dot moving along a route. SMIL's own `begin` counts from when the page loaded,
 * not from when the dot appears, so the start is triggered by hand after `delay` ms.
 */
function RouteTraveller({ path, delay }: { path: string; delay: number }) {
  const opacity = useRef<SVGAnimateElement>(null);
  const motion = useRef<SVGAnimateMotionElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      opacity.current?.beginElement();
      motion.current?.beginElement();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [delay]);
  return (
    <circle r="1.1" fill="#111" opacity="0">
      <animate ref={opacity} attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="2.6s" begin="indefinite" repeatCount="indefinite" />
      <animateMotion ref={motion} dur="2.6s" begin="indefinite" repeatCount="indefinite" path={path} />
    </circle>
  );
}

function AreaMap({ on: active }: { on: boolean }) {
  const t = useTranslations("home.features");
  // Plays like a short looping film while it's on screen.
  const on = useLoop(active, 9000);
  const min = t("visual.minutes");
  return (
    <>
      {/* Map: soft land, a park, water and streets, in the calm style of the app's map. */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <rect width="100" height="100" fill="#f3f1ec" />
        <path d="M-5 76 C 12 70, 24 84, 40 80 S 56 94, 60 105 L -5 105 Z" fill="#d6ead2" />
        <g stroke="#ffffff" strokeLinecap="round" fill="none">
          {STREETS.map(([d, w]) => (
            <path key={d} d={d} strokeWidth={w} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <path d="M90 -5 C 86 20, 97 34, 93 54 S 97 80, 105 105 L 105 -5 Z" fill="#cfe3f1" />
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
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={on ? 0 : 1}
            className="transition-[stroke-dashoffset] duration-1000 ease-out"
            style={{ transitionDelay: on ? `${300 + i * 250}ms` : "0ms" }}
          />
        ))}
        {/* Little travellers that set off from the home once their route has reached the place. */}
        {on && PLACES.map(({ key, path }, i) => <RouteTraveller key={`dot-${key}`} path={path} delay={1500 + i * 250} />)}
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
        <span className="absolute inset-0 rounded-full bg-neutral-900/15 animate-ping" />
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
  const shown = useCountUp(score, on, 1100, 150);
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
        className="transition-[stroke-dashoffset] duration-1000 ease-out"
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
        {shown}%
      </text>
    </svg>
  );
}

function Report({ on: active }: { on: boolean }) {
  const t = useTranslations("home.features.spotlight.report.visual");
  // Builds itself up again every few seconds while it's on screen.
  const on = useLoop(active, 9000);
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
        <img src="/images/nekreta-logo-black.png" alt="" className="h-3.5 w-auto" />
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
  text: ReactNode;
  label: string;
  flip?: boolean;
  tall?: boolean;
  children: (on: boolean) => ReactNode;
}) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className="motion-ok grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <div className={cn("min-w-0", flip && "lg:order-2")}>
        <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">{text}</p>
      </div>
      <div className={cn("min-w-0", flip && "lg:order-1")}>
        <ScrollRise>
          <Screen label={label} tall={tall}>
            {children(seen)}
          </Screen>
        </ScrollRise>
      </div>
    </div>
  );
}

export function KeyFeatures() {
  const t = useTranslations("home.features");

  return (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-24">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 max-lg:py-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="features-heading"
            className={`${introFont.className} mt-4 text-2xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-4xl`}
          >
            {t("heading")}
          </h2>
        </div>

        <div className="mt-16 space-y-24 sm:space-y-32">
          <Spotlight title={t("spotlight.area.title")} text={t.rich("spotlight.area.text", { b: highlight })} label={t("spotlight.area.label")}>
            {(on) => <AreaMap on={on} />}
          </Spotlight>
          <Spotlight
            title={t("spotlight.report.title")}
            text={t.rich("spotlight.report.text", { b: highlight })}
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
