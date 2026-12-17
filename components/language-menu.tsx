"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Flag, LanguageList } from "@/components/language-list";
import { Button } from "@/components/ui/button";
import { getLanguage } from "@/i18n/languages";
import { usePathname, useRouter } from "@/i18n/navigation";

/** The language button in the header: opens a searchable list of every language. */
export function LanguageMenu() {
  const t = useTranslations("locale");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <Button
        type="button"
        size="sm"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("label")}
        onClick={() => setOpen((value) => !value)}
        // Grey in dark mode, like the boxes in the chat.
        className="dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
      >
        {/* The flag of the language the site is shown in, instead of a globe. */}
        <Flag flag={getLanguage(locale)?.flag ?? "gb"} className="text-[15px]" />
        <span className="hidden max-w-36 truncate sm:inline">{getLanguage(locale)?.name ?? locale}</span>
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label={t("label")}
          className="motion-ok absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-border bg-popover p-2 shadow-lg origin-top-right pop-down"
        >
          <LanguageList
            autoFocus
            listClassName="max-h-[min(60vh,24rem)]"
            onSelect={(code) => {
              setOpen(false);
              router.replace(pathname, { locale: code });
            }}
          />
        </div>
      )}
    </div>
  );
}
