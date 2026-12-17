"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** The parts of the homepage listed in the section menu, in page order. */
export const SECTION_LINKS = ["start", "about", "launch", "work", "partner", "how", "features", "get-started"] as const;

/** Computers: every part of the page in a row under the bar, like SpaceX. Hidden on phones and tablets. */
export function SectionMenu() {
  const t = useTranslations("home.sectionNav");
  return (
    <nav aria-label={t("label")} className="hidden max-w-[40%] lg:block print:hidden">
      <ul className="flex flex-wrap gap-x-7 gap-y-3">
        {SECTION_LINKS.map((id) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="group relative text-[12px] font-semibold tracking-[0.14em] text-foreground/80 uppercase transition-colors hover:text-foreground"
            >
              {t(id)}
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 left-0 h-px w-0 bg-foreground transition-[width] duration-300 group-hover:w-full"
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The middle of the top bar.
 * - Phones and tablets on the homepage: "Explore the page", which expands into a big list of the page's parts.
 * - Everywhere else (and on computers): the normal button, passed in as `fallback`.
 */
export function BarMiddle({ fallback }: { fallback: ReactNode }) {
  const t = useTranslations("home.sectionNav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const onHome = pathname === "/";

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!onHome) return <>{fallback}</>;

  return (
    <>
      <div className="hidden lg:contents">{fallback}</div>
      <div ref={rootRef} className="lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="section-menu-list"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background dark:bg-neutral-800 dark:text-white"
        >
          {t("toggle")}
          <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", open && "rotate-180")} aria-hidden="true" />
        </button>
        {/* Drops down under the whole bar, with its own background so it reads clearly over the page. */}
        {/* Opens like a motion graphic: the panel grows out of the bar (scale, slide and blur into focus)
            with a soft spring, then the rows glide in one after another. Closes the same way in reverse. */}
        <div
          id="section-menu-list"
          className={cn(
            "motion-ok absolute inset-x-0 top-full origin-top transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open ? "translate-y-0 scale-100 opacity-100 blur-0" : "pointer-events-none -translate-y-3 scale-[0.94] opacity-0 blur-md",
          )}
        >
          <div>
            <nav aria-label={t("label")}>
              <ul className="mt-3 rounded-3xl border border-border bg-background px-6 py-1 shadow-xl dark:border-white/20">
                {SECTION_LINKS.map((id, index) => (
                  <li
                    key={id}
                    className={cn(
                      "transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0",
                    )}
                    style={{ transitionDelay: open ? `${120 + index * 45}ms` : "0ms" }}
                  >
                    <a
                      href={`/#${id}`}
                      tabIndex={open ? 0 : -1}
                      onClick={() => setOpen(false)}
                      className="block border-b border-border/60 py-3.5 text-lg font-semibold tracking-[0.08em] text-foreground uppercase last:border-b-0 dark:border-white/15"
                    >
                      {t(id)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}
