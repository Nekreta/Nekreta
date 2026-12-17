"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AuroraSky } from "@/features/home/aurora-sky";
import { introFont } from "@/features/home/intro-font";

/** Launch: 1 February 2027, 10:00 Swedish time (UTC+1 in winter). */
const LAUNCH_AT = new Date("2027-02-01T10:00:00+01:00").getTime();

function remaining(now: number) {
  const diff = Math.max(0, LAUNCH_AT - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    done: diff === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** The waitlist sign-up (email field and button), styled for a dark background. */
export function WaitlistForm() {
  const t = useTranslations("home.countdown.waitlist");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "invalid" | "error">("idle");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, website }),
      });
      if (response.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus(response.status === 400 ? "invalid" : "error");
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p role="status" className="rounded-full border border-white/20 px-6 py-4 text-center text-sm font-medium text-white">
        {t("success")}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto w-full max-w-xl">
      <p className="text-center text-sm text-white/70">{t("description")}</p>
      <div className="mt-4 flex items-center gap-2 rounded-full border border-white/20 bg-white/5 p-1.5 pl-5 backdrop-blur transition-colors focus-within:border-white/50">
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("placeholder")}
          aria-label={t("placeholder")}
          className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
        />
        <input
          type="text"
          name="website"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-[opacity,background-color] hover:opacity-90 disabled:opacity-60 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700 dark:hover:opacity-100"
        >
          {status === "loading" ? t("sending") : t("button")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {(status === "invalid" || status === "error") && (
        <p role="alert" className="mt-2 text-center text-sm text-red-300">
          {status === "invalid" ? t("invalid") : t("error")}
        </p>
      )}
      <p className="mt-3 text-center text-xs text-white/45">{t("consent")}</p>
    </form>
  );
}

export function Countdown() {
  const t = useTranslations("home.countdown");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const time = now === null ? null : remaining(now);

  const units = [
    { key: "days", value: time?.days },
    { key: "hours", value: time?.hours },
    { key: "minutes", value: time?.minutes },
    { key: "seconds", value: time?.seconds },
  ] as const;

  return (
    <div className="relative isolate overflow-hidden bg-[#03060c] px-4 py-28 sm:px-6 text-white sm:py-36 mx-3 rounded-[2rem] sm:mx-6 sm:rounded-[2.5rem] dark:mx-0 dark:rounded-none dark:bg-background dark:py-36 dark:sm:py-48">
      {/* In dark mode the sky fades out at the top and bottom, so the section melts into the black page without an edge. */}
      <AuroraSky className="absolute inset-0 -z-10 h-full w-full dark:[mask-image:linear-gradient(to_bottom,transparent,black_28%,black_68%,transparent)]" />
      {/* A gentle darkening behind the text so it stays easy to read. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_50%_at_50%_55%,rgba(0,0,0,0.55),transparent)]"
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
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.35em] text-white/60 uppercase">{t("eyebrow")}</p>
          <h2 id="launch-heading" className={`${introFont.className} mt-5 text-2xl tracking-[0.12em] sm:text-4xl`}>
            {t("date")}
          </h2>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-white/70">
            {t("sweden")}
            <svg viewBox="0 0 16 10" className="h-3.5 w-auto rounded-[2px]" role="img" aria-label="Sweden">
              <rect width="16" height="10" fill="#006AA7" />
              <rect x="5" width="2" height="10" fill="#FECC00" />
              <rect y="4" width="16" height="2" fill="#FECC00" />
            </svg>
          </p>
        </div>

        {time?.done ? (
          <p className={`${introFont.className} mt-12 text-center text-3xl tracking-[0.1em]`}>{t("launched")}</p>
        ) : (
          <div className="mt-12 flex items-start justify-center gap-2 sm:gap-8" role="timer" aria-live="off">
            {units.map(({ key, value }, index) => (
              <div key={key} className="flex items-start gap-2 sm:gap-8">
                {index > 0 && (
                  <span aria-hidden="true" className={`${introFont.className} text-3xl text-white/30 min-[420px]:text-4xl sm:text-7xl`}>
                    :
                  </span>
                )}
                <div className="text-center">
                  <div className={`${introFont.className} overflow-hidden text-3xl tabular-nums min-[420px]:text-4xl sm:text-7xl`}>
                    <span key={value} className="motion-safe:animate-[count-in_0.45s_ease-out] inline-block">
                      {value === undefined ? "--" : String(value).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="mt-3 text-[10px] tracking-[0.15em] text-white/55 uppercase sm:text-xs sm:tracking-[0.3em]">{t(key)}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-14">
          <WaitlistForm />
        </div>
      </div>
    </div>
  );
}
