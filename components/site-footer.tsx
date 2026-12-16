import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { SOCIAL_LINKS } from "@/lib/site";
import { introFont } from "@/features/home/intro-font";
import { SupportLink } from "@/components/support-link";

/**
 * A quiet, centred footer: the logo on top, the social media names as text
 * below it, and the copyright and legal links at the bottom.
 *
 * The links are plain https addresses and open in the same tab, so on a phone
 * with the app installed the app opens, and otherwise the browser does.
 */
export function SiteFooter() {
  const t = useTranslations("footer");

  return (
    <footer className="print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-24 pb-12 text-center sm:px-6">
        <Link href="/" className="inline-flex" aria-label="Nekreta">
          {/* The roof-shaped mark: black for light mode, white for dark mode. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/realt-mark-footer-light-mode.png" alt="" className="block h-20 w-auto dark:hidden sm:h-24" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/realt-mark-footer-dark-mode.png" alt="" className="hidden h-20 w-auto dark:block sm:h-24" />
        </Link>

        <ul className={`${introFont.className} mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm tracking-[0.12em] uppercase sm:text-base`}>
          {SOCIAL_LINKS.map(({ key, href }) => (
            <li key={key}>
              <a href={href} rel="noopener" className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">
                {t(key)}
              </a>
            </li>
          ))}
        </ul>

        <ul className={`${introFont.className} mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm tracking-[0.12em] uppercase text-foreground sm:text-base`}>
          <li>
            <Link href="/#partner" className="underline-offset-4 transition-opacity hover:opacity-70 hover:underline">
              {t("partnerLink")}
            </Link>
          </li>
          <li>
            <SupportLink className="underline-offset-4 transition-opacity hover:opacity-70 hover:underline">
              {t("supportLink")}
            </SupportLink>
          </li>
        </ul>
      </div>

      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:px-6">
        <p>{t("copyright", { year: new Date().getFullYear() })}</p>
        <nav aria-label={t("legalNav")} className="flex flex-wrap gap-5">
          <Link href="/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
            {t("privacyLink")}
          </Link>
          <Link href="/terms" className="underline-offset-4 hover:text-foreground hover:underline">
            {t("termsLink")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
