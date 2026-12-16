import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { introFont } from "@/features/home/intro-font";
import { WaitlistForm } from "@/features/home/countdown";

/** Shown instead of the home seekers' chat until the launch on 1 February 2027. */
export function ComingSoon() {
  const t = useTranslations("comingSoon");
  return (
    <main className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-black px-6 py-24 text-white">
      {/* A soft light behind the text, in the same spirit as the chat bar's glow. */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 h-[28rem] w-[42rem] max-w-[120vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.06] blur-3xl"
      />
      <div className="w-full max-w-xl text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/nekreta-logo-white.png" alt="Nekreta" className="mx-auto h-6 w-auto sm:h-7" />
        <p className="mt-12 text-xs font-medium tracking-[0.35em] text-white/60 uppercase">{t("eyebrow")}</p>
        <h1 className={`${introFont.className} mt-5 text-2xl leading-snug tracking-[0.1em] text-balance uppercase sm:text-4xl`}>
          {t("title")}
        </h1>
        <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-white/70">{t("text")}</p>
        <div className="mt-10">
          <WaitlistForm />
        </div>
        <div className="mt-12 flex flex-col items-center gap-4 text-sm sm:flex-row sm:justify-center sm:gap-8">
          <Link href="/" className="inline-flex items-center gap-2 text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("back")}
          </Link>
          <Link href="/broker" className="text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline">
            {t("broker")}
          </Link>
        </div>
      </div>
    </main>
  );
}
