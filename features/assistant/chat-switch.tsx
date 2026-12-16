"use client";

import type { ComponentProps, MouseEvent } from "react";

import { Link, useRouter } from "@/i18n/navigation";

/** sessionStorage flag: the next chat page should play its intro after a switch. */
export const CHAT_SWITCH_KEY = "realtai.chatSwitch";
/** id of the full-screen cover that fades in before the switch. */
export const CHAT_SWITCH_OVERLAY_ID = "chat-switch-overlay";
const FADE_MS = 700;

/** Removes the cover once the next page has its own intro in place. */
export function removeChatSwitchOverlay() {
  document.getElementById(CHAT_SWITCH_OVERLAY_ID)?.remove();
}

/**
 * For pages without an intro (the estate agents' sign-in): forget the switch
 * and let the cover fade away so the page shows smoothly.
 */
export function fadeOutChatSwitchOverlay() {
  try {
    window.sessionStorage.removeItem(CHAT_SWITCH_KEY);
  } catch {
    // Nothing to forget.
  }
  const cover = document.getElementById(CHAT_SWITCH_OVERLAY_ID);
  if (!cover) return;
  cover.style.transition = "opacity 600ms ease-out";
  cover.style.animation = "none";
  cover.style.opacity = "1";
  requestAnimationFrame(() => {
    cover.style.opacity = "0";
  });
  window.setTimeout(() => cover.remove(), 650);
}

/**
 * Link between the home seekers' chat and Nekreta Work. On click the whole
 * screen fades to the background colour (black in dark mode, white in light
 * mode), then the other chat opens and plays its intro.
 */
export function ChatSwitchLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: "/assistant" | "/broker" }) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (document.getElementById(CHAT_SWITCH_OVERLAY_ID)) return;

    try {
      window.sessionStorage.setItem(CHAT_SWITCH_KEY, "1");
    } catch {
      // Without storage the next page simply opens without the intro.
    }

    const cover = document.createElement("div");
    cover.id = CHAT_SWITCH_OVERLAY_ID;
    cover.setAttribute("aria-hidden", "true");
    cover.className = "motion-ok chat-switch-fade fixed inset-0 z-[200] bg-background";
    document.body.appendChild(cover);

    window.setTimeout(() => router.push(href), FADE_MS);
    // Safety net: never leave the screen covered if the next page has no intro.
    window.setTimeout(removeChatSwitchOverlay, FADE_MS + 4000);
  }

  return <Link href={href} onClick={handleClick} {...props} />;
}
