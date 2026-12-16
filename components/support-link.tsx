"use client";

import type { ReactNode } from "react";

const SUPPORT_EMAIL = "support@nekreta.com";
const MAILTO = `mailto:${SUPPORT_EMAIL}`;
const GMAIL_COMPOSE = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SUPPORT_EMAIL)}`;

/**
 * Opens a new email to support straight away.
 * On phones and tablets the mailto link opens the mail app the person uses.
 * On computers there is often no mail app set up, so a new Gmail message
 * opens in a new tab instead (where most people are already signed in).
 */
export function SupportLink({ className, children }: { className?: string; children: ReactNode }) {
  function open(event: React.MouseEvent<HTMLAnchorElement>) {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch) return; // let the mailto link open the mail app
    event.preventDefault();
    window.open(GMAIL_COMPOSE, "_blank", "noopener");
  }

  return (
    <a href={MAILTO} onClick={open} className={className}>
      {children}
    </a>
  );
}
