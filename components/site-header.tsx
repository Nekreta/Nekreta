import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/logo";
import { LogoMark } from "@/components/logo-mark";
import { LanguageMenu } from "@/components/language-menu";
import { Button } from "@/components/ui/button";
import { BarMiddle } from "@/features/home/section-menu";

export function SiteHeader() {
  const t = useTranslations();

  return (
    // In dark mode the bar is as dark as the page, outlined by a glowing white line like an LED strip.
    // The bar reaches past the page content by its own corner radius (half its 3.5rem height), so its straight
    // part starts exactly where the text below begins and ends where the intro window ends.
    // The bar sits at the top of the page and scrolls away with it (it does not follow you down).
    // The bar always reads left to right (logo left, language menu right), also on right-to-left pages.
    <header className="relative z-40 px-4 pb-3 pt-3 sm:px-3 sm:pt-4 print:hidden">
      <div dir="ltr" className="relative mx-auto grid h-14 max-w-[78.5rem] grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-full border border-border bg-card/90 px-3 shadow-sm backdrop-blur sm:px-5 dark:border-white/90 dark:bg-background dark:shadow-[0_0_4px_rgba(255,255,255,0.8),0_0_14px_rgba(255,255,255,0.45),0_0_32px_rgba(255,255,255,0.2),inset_0_0_8px_rgba(255,255,255,0.18)]">
        <Link href="/" aria-label="Nekreta" className="flex shrink-0 items-center justify-self-start">
          {/* On phones the full wordmark collides with the button, so show the mark, moved in a little so it
              sits as far from the edge as the language button does on the other side. */}
          <LogoMark className="ml-5 h-6 w-6 shrink-0 sm:hidden" />
          {/* Wrapped, because the logo switches its own display for light/dark mode. */}
          <span className="hidden sm:block">
            <Logo className="h-5" />
          </span>
        </Link>
        {/* The middle is always in the true centre of the bar (three columns: logo, middle, language).
            On the homepage, phones and tablets get "Explore the page" here instead (see BarMiddle). */}
        <div className="flex justify-center justify-self-center">
          <BarMiddle
            fallback={
              <nav aria-label={t("nav.primary")}>
                <Button asChild size="sm" className="dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700">
                  <Link href="/assistant">{t("home.hero.cta")}</Link>
                </Button>
              </nav>
            }
          />
        </div>
        <div className="flex items-center gap-4 justify-self-end">
          <LanguageMenu />
        </div>
      </div>
    </header>
  );
}
