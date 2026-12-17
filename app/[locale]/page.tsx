import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/features/home/countdown";
import { DeviceShowcase } from "@/features/home/device-showcase";
import { introFont } from "@/features/home/intro-font";
import { CodeSkyline } from "@/features/home/code-skyline";
import { SectionMenu } from "@/features/home/section-menu";
import { highlight } from "@/features/home/highlight";
import { BackToTop } from "@/features/home/back-to-top";
import { HowItWorks } from "@/features/home/how-it-works";
import { KeyFeatures } from "@/features/home/key-features";
import { PartnerForm } from "@/features/home/partner-form";
import { WorkTablet } from "@/features/home/work-tablet";

export default function Home() {
  const t = useTranslations("home");

  return (
    <div className="flex flex-col">
      {/* Intro: a full black screen above the hero, pulled up under the sticky header so it fills the whole window.
          On phones it uses the large viewport height (100lvh), so the picture also reaches under Safari's
          floating address bar instead of stopping above it. */}
      <section
        id="intro"
        aria-labelledby="intro-heading"
        className="relative -mt-20 flex h-[100svh] w-full items-center overflow-hidden bg-background text-foreground sm:-mt-[5.25rem] max-lg:h-[100lvh]"
      >
        {/* Phones only: the city-and-code window becomes the background behind the heading.
            Faded into the page at the top (behind the menu) and softly darkened so the text stays easy to read. */}
        <div aria-hidden="true" className="absolute inset-0 lg:hidden">
          <CodeSkyline />
          <div className="absolute inset-0 bg-gradient-to-b from-background from-25% via-background/60 via-55% to-background/75" />
          {/* Fades fully into the page at the bottom, so there is no hard edge where the picture ends. */}
          <div className="absolute inset-x-0 bottom-0 h-[calc(100lvh-100svh+6rem)] bg-gradient-to-b from-transparent to-background" />
        </div>
        {/* Section menu like SpaceX, right under the bar: one or two words per part of the page,
            kept in the left column so it stays clear of the window. */}
        <div className="absolute inset-x-0 top-[5.75rem] z-10 sm:top-[6.5rem]">
          <div className="mx-auto w-full max-w-7xl px-6 sm:px-10">
            <SectionMenu />
          </div>
        </div>
        <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between gap-12 px-6 sm:px-10">
          {/* Text on the left, in every language. */}
          <div className="max-w-full lg:max-w-[40%]">
            <h1
              id="intro-heading"
              className={`${introFont.className} text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.2] tracking-[0.12em] text-balance uppercase [overflow-wrap:anywhere] hyphens-auto max-lg:[text-shadow:0_0_10px_rgba(0,0,0,0.35),0_0_2px_#fff,0_0_8px_#fff,0_0_20px_#fff,0_0_40px_#fff,0_0_70px_#fff] max-lg:dark:[text-shadow:0_0_10px_rgba(255,255,255,0.75),0_0_22px_rgba(255,255,255,0.35),0_0_2px_#000,0_0_14px_#000,0_0_36px_#000,0_0_70px_#000]`}
            >
              {t("intro.heading")}
            </h1>
            <p className="mt-6 max-w-md text-base font-medium leading-relaxed text-muted-foreground [overflow-wrap:anywhere] sm:text-lg max-lg:font-semibold max-lg:text-foreground max-lg:[text-shadow:0_0_2px_#fff,0_0_8px_#fff,0_0_18px_#fff,0_0_36px_#fff] max-lg:dark:[text-shadow:0_0_8px_rgba(255,255,255,0.55),0_0_2px_#000,0_0_10px_#000,0_0_24px_#000,0_0_48px_#000]">{t.rich("intro.text", { b: highlight })}</p>
          </div>
          {/* Right: a tall window split by a line into a top part (20%) and a bottom part (80%). Content comes later. */}
          <div
            className="hidden h-[72svh] max-h-[760px] w-[54%] shrink-0 flex-col overflow-hidden rounded-[2rem] border border-border bg-[#f4f6fa] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)] lg:flex dark:bg-[#090b0f]"
          >
            <div className="flex basis-[20%] items-center px-8 xl:px-10">
              <p className={`${introFont.className} text-[clamp(0.95rem,1.35vw,1.3rem)] leading-snug tracking-[0.14em] text-balance uppercase`}>
                {t("intro.panelTitle")}
              </p>
            </div>
            <div className="h-px shrink-0 bg-border" />
            <div className="min-h-0 basis-[80%]">
              <CodeSkyline />
            </div>
          </div>
        </div>
        {/* A quiet hint to scroll on, at the bottom of the screen. */}
        <a
          href="#start"
          className="group absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-medium tracking-[0.3em] text-muted-foreground uppercase transition-colors hover:text-foreground max-lg:bottom-[calc(100lvh-100svh+2rem)]"
        >
          {t("intro.scroll")}
          <ChevronDown className="h-5 w-5 motion-safe:animate-bounce" aria-hidden="true" />
        </a>
      </section>
      <section id="start" className="mx-auto grid scroll-mt-24 min-h-[calc(100svh-5rem)] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] max-lg:min-h-0 max-lg:gap-6 max-lg:pb-6">
        <div className="text-left">
          <h2 className={`${introFont.className} text-3xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-4xl`}>
            {t("hero.heading")}
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground max-lg:flow-root">
            {/* Phones and tablets: only the phone, on the right next to the first paragraph. The text flows
                around it and the rest of the paragraph continues underneath in full width. */}
            <DeviceShowcase phoneOnly className="float-right mb-3 ml-4 mt-1 w-[42%] max-w-[220px] lg:hidden" />
            {/* lg:!mt-0 keeps the computer layout exactly as before (the phone above is hidden there). */}
            <p className="lg:!mt-0">{t.rich("hero.paragraph1", { b: highlight })}</p>
            <p>{t.rich("hero.paragraph2", { b: highlight })}</p>
          </div>
          <div className="mt-10">
            <Button asChild size="lg" className="dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700">
              <Link href="/assistant">
                {t("hero.cta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
        {/* Computers: laptop and phone side by side. Phones and tablets show only the phone, next to the text. */}
        <DeviceShowcase className="hidden lg:block" />
      </section>

      {/* About us: one big statement, three short columns and three key figures. */}
      <section id="about" aria-labelledby="about-heading" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 max-lg:pt-12">
          <p className="text-xs font-medium tracking-[0.35em] text-muted-foreground uppercase">{t("about.eyebrow")}</p>
          <h2
            id="about-heading"
            className={`${introFont.className} mt-6 max-w-4xl text-3xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-5xl`}
          >
            {t("about.statement")}
          </h2>

          <div className="mt-16 grid gap-10 border-t border-border pt-10 sm:grid-cols-3 sm:gap-12">
            {(["what", "money", "vision"] as const).map((key) => (
              <div key={key}>
                <h3 className="text-sm font-semibold tracking-wide">{t(`about.cols.${key}.title`)}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{t.rich(`about.cols.${key}.text`, { b: highlight })}</p>
              </div>
            ))}
          </div>

          <dl className="mt-20 grid gap-10 sm:grid-cols-3 max-lg:mt-12 max-sm:grid-cols-3 max-sm:gap-3">
            {(["free", "launch", "ai"] as const).map((key) => (
              <div key={key}>
                <dt className="sr-only">{t(`about.stats.${key}Label`)}</dt>
                <dd>
                  <span className={`${introFont.className} block text-5xl tracking-[0.06em] sm:text-6xl max-sm:text-[1.7rem] max-sm:tracking-[0.04em]`}>
                    {t(`about.stats.${key}Value`)}
                  </span>
                  <span aria-hidden="true" className="mt-3 block text-sm text-muted-foreground max-sm:mt-2 max-sm:text-[11px] max-sm:leading-snug">
                    {t(`about.stats.${key}Label`)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Launch: a full-width countdown and the waitlist. */}
      <section id="launch" aria-labelledby="launch-heading" className="scroll-mt-24">
        <Countdown />
      </section>

      {/* Realt AI Work (for estate agents): being built step by step. */}
      <section id="work" aria-labelledby="work-heading" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 max-lg:pb-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-medium tracking-[0.35em] text-muted-foreground uppercase">{t("work.eyebrow")}</p>
              <h2
                id="work-heading"
                className={`${introFont.className} mt-4 max-w-xl text-lg font-normal leading-[1.2] tracking-[0.06em] break-words text-balance min-[400px]:text-xl sm:text-3xl lg:text-2xl xl:text-3xl`}
              >
                {t("work.heading")}
              </h2>
              <div className="mt-5 max-w-[28rem] space-y-4 text-lg text-muted-foreground text-pretty">
                <p>{t.rich("work.text", { b: highlight })}</p>
                {/* Phones and tablets: the screen sits between the two paragraphs. */}
                <WorkTablet className="!my-8 lg:hidden" />
                <p>{t.rich("work.text2", { b: highlight })}</p>
              </div>
              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm font-medium">
                <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
                {t("work.status")}
              </p>
            </div>
            {/* Computers: the screen beside the text, as before. */}
            <WorkTablet className="hidden lg:block" />
          </div>

          {/* Where Work is going: estate agents now, the rest of the industry next. */}
          <div className="mt-20">
            <h3 className="text-xs font-medium tracking-[0.35em] text-muted-foreground uppercase">
              {t("work.industries.heading")}
            </h3>
            <ul className="mt-6 grid gap-4 sm:grid-cols-3">
              {(["agents", "property", "build"] as const).map((key) => {
                const now = key === "agents";
                return (
                  <li
                    key={key}
                    className={`rounded-3xl border p-6 ${now ? "border-foreground/30" : "border-border"}`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        now ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {now && <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />}
                      {now ? t("work.industries.now") : t("work.industries.soon")}
                    </span>
                    <p className={`${introFont.className} mt-5 text-lg tracking-[0.06em]`}>
                      {t(`work.industries.${key}.title`)}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {t.rich(`work.industries.${key}.text`, { b: highlight })}
                    </p>
                  </li>
                );
              })}
            </ul>
            <a
              href="https://www.instagram.com/nekretawork/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
              </svg>
              {t("work.instagram")}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* For companies: a short form to start a conversation about working together. */}
      <section id="partner" aria-labelledby="partner-heading" className="scroll-mt-24">
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 sm:py-32 max-lg:py-12">
          <h2
            id="partner-heading"
            className={`${introFont.className} mt-4 text-3xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-4xl`}
          >
            {t("partner.heading")}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{t.rich("partner.text", { b: highlight })}</p>
          <div className="mt-12">
            <PartnerForm />
          </div>
        </div>
      </section>
      <HowItWorks />

      <KeyFeatures />

      {/* The end: a home with its lights on, the kind of place you are looking for. */}
      <section
        id="get-started"
        aria-labelledby="final-cta-heading"
        className="relative isolate mb-6 flex h-[85svh] min-h-[600px] items-center overflow-hidden bg-black text-white mx-3 rounded-[2rem] sm:mx-6 sm:rounded-[2.5rem] dark:mx-0 dark:rounded-none dark:mb-0 dark:h-[100svh] dark:min-h-[640px]"
      >
        <Image
          src="/images/cta/home.jpg"
          alt=""
          fill
          sizes="100vw"
          className="motion-ok -z-10 object-cover object-[40%_50%] animate-[cta-drift_24s_ease-in-out_infinite_alternate]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_65%_55%_at_50%_50%,rgba(0,0,0,0.6),rgba(0,0,0,0.15))]"
        />
        {/* Dark mode: soft fades into the black page above and below. Light mode: a rounded panel instead. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 hidden h-40 dark:block bg-gradient-to-b from-background via-background/60 to-transparent sm:h-56"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 hidden h-40 dark:block bg-gradient-to-t from-background via-background/60 to-transparent sm:h-56"
        />
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2
            id="final-cta-heading"
            className={`${introFont.className} text-3xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-5xl`}
          >
            {t("finalCta.heading")}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/80">{t.rich("finalCta.text", { b: highlight })}</p>
          <Link
            href="/assistant"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-black transition-[opacity,background-color] hover:opacity-90 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700 dark:hover:opacity-100"
          >
            {t("finalCta.button")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <ol className="mt-12 flex flex-col items-center gap-3 text-sm text-white/75 sm:flex-row sm:justify-center sm:gap-3">
            {(["tell", "report", "home"] as const).map((key, index) => (
              <li key={key} className="flex items-center gap-3">
                {index > 0 && <ChevronRight className="hidden h-4 w-4 text-white/40 sm:block" aria-hidden="true" />}
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30 text-xs">
                  {index + 1}
                </span>
                {t(`finalCta.steps.${key}`)}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Phones and tablets: a button at the very bottom that takes you back to the top. */}
      <BackToTop label={t("backToTop")} className="lg:hidden" />
    </div>
  );
}
