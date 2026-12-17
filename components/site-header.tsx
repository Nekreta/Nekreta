import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/logo";
import { LogoMark } from "@/components/logo-mark";
import { LanguageMenu } from "@/components/language-menu";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const t = useTranslations();

  return (
    // In dark mode a fade behind the floating bar hides page content scrolling past above it; light mode has no fade.
    // The bar always reads left to right (logo left, language menu right), also on right-to-left pages.
    <header className="sticky top-0 z-40 dark:bg-gradient-to-b dark:from-background dark:via-background/90 dark:to-transparent px-4 pb-3 pt-3 sm:px-6 sm:pt-4 print:hidden">
      <div dir="ltr" className="mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full sm:grid sm:grid-cols-[1fr_auto_1fr] border border-border bg-card/90 px-3 shadow-sm backdrop-blur sm:px-5">
        <Link href="/" aria-label="Nekreta" className="flex shrink-0 items-center justify-self-start">
          {/* On phones the full wordmark collides with the button, so show the mark. */}
          <LogoMark className="h-6 w-6 shrink-0 sm:hidden" />
          {/* Wrapped, because the logo switches its own display for light/dark mode. */}
          <span className="hidden sm:block">
            <Logo className="h-5" />
          </span>
        </Link>
        {/* On phones the button sits in the middle of the space between the logo and the language menu, so it looks centred. */}
        <nav aria-label={t("nav.primary")} className="flex flex-1 justify-center sm:flex-none sm:justify-self-center">
          <Button asChild size="sm">
            <Link href="/assistant">{t("home.hero.cta")}</Link>
          </Button>
        </nav>
        <div className="flex items-center gap-4 justify-self-end">
          {/* Only on wider screens: on phones the middle button has the room. */}
          <Link
            href="/#partner"
            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
          >
            {t("nav.partner")}
          </Link>
          <LanguageMenu />
        </div>
      </div>
    </header>
  );
}
