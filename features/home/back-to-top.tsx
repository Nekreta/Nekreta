"use client";

import { ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";

/** A button at the very bottom of the homepage that glides back up to the top. */
export function BackToTop({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn("flex justify-center py-10", className)}>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-colors dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
        {label}
      </button>
    </div>
  );
}
