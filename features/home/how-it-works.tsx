"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Gauge, MessageSquareText, Scale, SlidersHorizontal, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { introFont } from "@/features/home/intro-font";
import { cn } from "@/lib/utils";

/**
 * How Realt AI works, told as a scroll story: the steps scroll past on one
 * side while a screen on the other side stays put and changes with each step.
 * On small screens every step simply shows its own picture under the text.
 */

const STEPS = [
  { key: "describe", icon: MessageSquareText },
  { key: "weights", icon: SlidersHorizontal },
  { key: "conflicts", icon: Scale },
  { key: "score", icon: Gauge },
] as const;

/** Shared look for anything that fades or slides in when its step is on. */
function appear(on: boolean, delay = 0) {
  return {
    className: cn(
      "transition-all duration-500 ease-out motion-reduce:transition-none",
      on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
    ),
    style: { transitionDelay: on ? `${delay}ms` : "0ms" },
  };
}

function Chip({ children, on, delay }: { children: ReactNode; on: boolean; delay: number }) {
  const a = appear(on, delay);
  return (
    <span
      className={cn("rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[13px] font-medium", a.className)}
      style={a.style}
    >
      {children}
    </span>
  );
}

function Pane({ index, on }: { index: number; on: boolean }) {
  const t = useTranslations("home.how.visual");

  if (index === 0) {
    const bubble = appear(on);
    return (
      <div className="flex h-full flex-col justify-center gap-5">
        <p
          className={cn(
            "max-w-[85%] self-end rounded-2xl bg-neutral-900 px-4 py-3 text-[15px] leading-snug text-white",
            bubble.className,
          )}
          style={bubble.style}
        >
          {t("message")}
        </p>
        <div className="flex flex-wrap gap-2">
          <Chip on={on} delay={500}>{t("chipBudget")}</Chip>
          <Chip on={on} delay={650}>{t("chipCommute")}</Chip>
          <Chip on={on} delay={800}>{t("chipSpace")}</Chip>
          <Chip on={on} delay={950}>{t("chipLifestyle")}</Chip>
        </div>
      </div>
    );
  }

  if (index === 1) {
    const bars = [
      { label: t("weightBudget"), value: 90 },
      { label: t("weightCommute"), value: 70 },
      { label: t("weightSpace"), value: 40 },
    ];
    return (
      <div className="flex h-full flex-col justify-center gap-6">
        {bars.map(({ label, value }, i) => (
          <div key={label}>
            <div className="mb-2 flex justify-between text-[14px]">
              <span className="font-medium">{label}</span>
              <span className="tabular-nums text-neutral-500">{value}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-neutral-900 transition-[width] duration-700 ease-out motion-reduce:transition-none"
                style={{ width: on ? `${value}%` : "0%", transitionDelay: on ? `${200 + i * 150}ms` : "0ms" }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (index === 2) {
    const card = appear(on);
    const hint = appear(on, 700);
    return (
      <div className="flex h-full flex-col justify-center">
        <div
          className={cn("rounded-2xl border border-amber-200 bg-amber-50/60 p-5", card.className)}
          style={card.style}
        >
          <div className="flex items-center gap-2.5">
            <TriangleAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <p className="text-[15px] font-semibold">{t("conflictTitle")}</p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Chip on={on} delay={300}>{t("conflictA")}</Chip>
            <span className="text-[13px] text-neutral-500">vs</span>
            <Chip on={on} delay={450}>{t("conflictB")}</Chip>
          </div>
          <p className={cn("mt-4 text-[14px] text-neutral-600", hint.className)} style={hint.style}>
            {t("conflictHint")}
          </p>
        </div>
      </div>
    );
  }

  const size = 132;
  const radius = size / 2 - 9;
  const circumference = 2 * Math.PI * radius;
  const reasons = [
    { text: t("reasonBudget"), plus: true },
    { text: t("reasonCommute"), plus: true },
    { text: t("reasonTradeoff"), plus: false },
  ];
  return (
    <div className="flex h-full items-center gap-6 sm:gap-8">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="h-24 w-24 shrink-0 sm:h-[132px] sm:w-[132px]"
        role="img"
        aria-label={t("score")}
      >
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f0f0f0" strokeWidth="10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#111"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={on ? circumference * 0.13 : circumference}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
        />
        <text x="50%" y="53%" textAnchor="middle" dominantBaseline="middle" fontSize="26" fontWeight="700" fill="#111">
          87%
        </text>
      </svg>
      <ul className="space-y-3 text-[14px]">
        {reasons.map(({ text, plus }, i) => {
          const a = appear(on, 400 + i * 150);
          return (
            <li key={text} className={cn(plus ? "" : "text-neutral-500", a.className)} style={a.style}>
              <span className={cn("mr-2 font-semibold", plus ? "text-emerald-600" : "text-neutral-400")}>
                {plus ? "+" : "−"}
              </span>
              {text}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A light Realt AI screen, like the devices higher up on the page. */
function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("overflow-hidden rounded-[28px] bg-neutral-900 p-2.5 shadow-2xl ring-1 ring-neutral-700", className)}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[20px] bg-white text-neutral-900">
        <div className="relative min-h-0 flex-1 px-6 py-6 sm:px-7">{children}</div>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const t = useTranslations("home.how");
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // A step is "on" while it crosses the middle band of the window.
    const view = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepRefs.current.forEach((el) => {
      if (el) view.observe(el);
    });
    return () => view.disconnect();
  }, []);

  return (
    <section aria-labelledby="how-heading">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="how-heading"
            className={`${introFont.className} text-2xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-4xl`}
          >
            {t("heading")}
          </h2>
          <p className="mt-4 text-muted-foreground">{t("subheading")}</p>
        </div>

        <div className="mt-16 lg:grid lg:grid-cols-2 lg:gap-20">
          <ol>
            {STEPS.map(({ key, icon: Icon }, index) => (
              <li
                key={key}
                ref={(el) => {
                  stepRefs.current[index] = el;
                }}
                data-step={index}
                className={cn(
                  "py-10 transition-opacity duration-500 lg:flex lg:min-h-[70vh] lg:flex-col lg:justify-center lg:py-0",
                  active === index ? "lg:opacity-100" : "lg:opacity-35",
                )}
              >
                <div className="flex items-center gap-4">
                  <span className={`${introFont.className} text-4xl tracking-[0.06em] text-muted-foreground/60`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{t(`steps.${key}.title`)}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-muted-foreground">
                  {t(`steps.${key}.description`)}
                </p>
                {/* Small screens: the picture right under its step. */}
                <Screen className="mt-8 h-[300px] lg:hidden">
                  <Pane index={index} on={still || active === index} />
                </Screen>
              </li>
            ))}
          </ol>

          {/* Large screens: one screen that stays in view and changes with the step. */}
          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-200px)]">
              <Screen className="h-[400px]">
                {STEPS.map(({ key }, index) => (
                  <div
                    key={key}
                    className={cn(
                      "absolute inset-0 px-7 py-6 transition-opacity duration-500 motion-reduce:transition-none",
                      active === index ? "opacity-100" : "pointer-events-none opacity-0",
                    )}
                  >
                    <Pane index={index} on={active === index} />
                  </div>
                ))}
              </Screen>
            </div>
          </div>
        </div>
        <p className="mt-10 text-center text-xs text-muted-foreground">{t("visual.caption")}</p>
      </div>
    </section>
  );
}
