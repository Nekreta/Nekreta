import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/features/home/countdown";
import { DeviceShowcase } from "@/features/home/device-showcase";
import { introFont } from "@/features/home/intro-font";
import { HowItWorks } from "@/features/home/how-it-works";
import { KeyFeatures } from "@/features/home/key-features";
import { PartnerForm } from "@/features/home/partner-form";
import { WorkTablet } from "@/features/home/work-tablet";

export default function Home() {
  const t = useTranslations("home");

  return (
    <div className="flex flex-col">
      {/* Intro: a full black screen above the hero, pulled up under the sticky header so it fills the whole window. */}
      <section
        id="intro"
        aria-labelledby="intro-heading"
        className="relative -mt-20 flex h-[100svh] w-full items-center overflow-hidden bg-black text-white sm:-mt-[5.25rem]"
      >
        {/* Background: the same city park by day in light mode and late in the evening in dark mode. */}
        <Image
          src="/images/intro/park-hero-day.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[60%_50%] dark:hidden"
        />
        <Image
          src="/images/intro/park-hero-night.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-[60%_50%] dark:block"
        />
        {/* Darker on the left so the white text stays readable, and a soft vignette like looking out of a window. */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent dark:from-black/65 dark:via-black/15" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent dark:from-black" />
        <div aria-hidden="true" className="absolute inset-0 shadow-[inset_0_0_140px_40px_rgba(0,0,0,0.35)] dark:shadow-[inset_0_0_140px_40px_rgba(0,0,0,0.75)]" />
        <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-10">
          {/* The text stays in the left half so it never runs over the building on the right, in every language. */}
          <div className="max-w-full lg:max-w-[44%]">
            <h1
              id="intro-heading"
              className={`${introFont.className} text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.2] tracking-[0.12em] text-balance uppercase [overflow-wrap:anywhere] hyphens-auto`}
            >
              {t("intro.heading")}
            </h1>
            <p className="mt-6 max-w-md text-base font-medium leading-relaxed text-white [overflow-wrap:anywhere] [text-shadow:0_1px_3px_rgba(0,0,0,0.75),0_2px_14px_rgba(0,0,0,0.55)] sm:text-lg">{t("intro.text")}</p>
          </div>
        </div>
        {/* A quiet hint to scroll on, at the bottom of the screen. */}
        <a
          href="#start"
          className="group absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-medium tracking-[0.3em] text-white/70 uppercase transition-colors hover:text-white"
        >
          {t("intro.scroll")}
          <ChevronDown className="h-5 w-5 motion-safe:animate-bounce" aria-hidden="true" />
        </a>
      </section>
      <section id="start" className="mx-auto grid scroll-mt-24 min-h-[calc(100svh-5rem)] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="text-left">
          <h2 className={`${introFont.className} text-3xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-4xl`}>
            {t("hero.heading")}
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>{t("hero.paragraph1")}</p>
            <p>{t("hero.paragraph2")}</p>
          </div>
          <div className="mt-10">
            <Button asChild size="lg">
              <Link href="/assistant">
                {t("hero.cta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
        {/* On phones the picture goes edge to edge so the laptop and phone are bigger. */}
        <DeviceShowcase className="-mx-4 w-[calc(100%+2rem)] sm:mx-0 sm:w-full" />
      </section>

      {/* About us: one big statement, three short columns and three key figures. */}
      <section id="about" aria-labelledby="about-heading" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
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
                <p className="mt-3 leading-relaxed text-muted-foreground">{t(`about.cols.${key}.text`)}</p>
              </div>
            ))}
          </div>

          <dl className="mt-20 grid gap-10 sm:grid-cols-3">
            {(["free", "launch", "ai"] as const).map((key) => (
              <div key={key}>
                <dt className="sr-only">{t(`about.stats.${key}Label`)}</dt>
                <dd>
                  <span className={`${introFont.className} block text-5xl tracking-[0.06em] sm:text-6xl`}>
                    {t(`about.stats.${key}Value`)}
                  </span>
                  <span aria-hidden="true" className="mt-3 block text-sm text-muted-foreground">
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
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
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
                <p>{t("work.text")}</p>
                <p>{t("work.text2")}</p>
              </div>
              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm font-medium">
                <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
                {t("work.status")}
              </p>
            </div>
            <WorkTablet />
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
                      {t(`work.industries.${key}.text`)}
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
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 sm:py-32">
          <h2
            id="partner-heading"
            className={`${introFont.className} mt-4 text-3xl font-normal leading-[1.2] tracking-[0.06em] text-balance sm:text-4xl`}
          >
            {t("partner.heading")}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{t("partner.text")}</p>
          <div className="mt-12">
            <PartnerForm />
          </div>
        </div>
      </section>
      <HowItWorks />

      <KeyFeatures />

      {/* The end: a home with its lights on, the kind of place you are looking for. */}
      <section
        aria-labelledby="final-cta-heading"
        className="relative isolate mb-6 flex h-[85svh] min-h-[600px] items-center overflow-hidden bg-black text-white mx-3 rounded-[2rem] sm:mx-6 sm:rounded-[2.5rem] dark:mx-0 dark:rounded-none dark:mb-0 dark:h-[100svh] dark:min-h-[640px]"
      >
        <Image
          src="/images/cta/home.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-10 object-cover object-[40%_50%] motion-safe:animate-[cta-drift_30s_ease-in-out_infinite_alternate]"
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
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/80">{t("finalCta.text")}</p>
          <Link
            href="/assistant"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-black transition-opacity hover:opacity-90"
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

    </div>
  );
}
