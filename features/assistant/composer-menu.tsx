"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { ChevronRight, FolderOpen, ImagePlus, Link2, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { ChatSwitchLink } from "./chat-switch";

export type ChatAudience = "seeker" | "broker";

type IconProps = { className?: string };
const ICON_STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** An estate agent: a person in a suit and tie, behind a laptop. */
function BrokerIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...ICON_STROKE}>
      <circle cx="12" cy="6" r="3" />
      <path d="M4.5 18v-1.5a7.5 7.5 0 0 1 4.2-6.7" />
      <path d="M19.5 18v-1.5a7.5 7.5 0 0 0-4.2-6.7" />
      <path d="M9.3 10.6 12 13.4l2.7-2.8" />
      <path d="M12 13.4 11.2 15h1.6z" />
      <rect x="7" y="15.5" width="10" height="5" rx="1" />
      <path d="M5 22h14" />
    </svg>
  );
}

/** A home seeker: a person holding a magnifying glass with a house in it. */
function SeekerIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...ICON_STROKE}>
      <circle cx="8.5" cy="6.5" r="3" />
      <path d="M2.5 21v-1.5a6 6 0 0 1 8.5-5.5" />
      <circle cx="16.5" cy="15" r="4" />
      <path d="m19.4 17.9 2.6 2.6" />
      <path d="M14.8 15.2 16.5 13.8l1.7 1.4v1.8h-3.4z" />
    </svg>
  );
}

/** Someone at work: a person carrying a briefcase. */
function WorkerIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...ICON_STROKE}>
      <circle cx="10" cy="5.5" r="3" />
      <path d="M4 20v-2.5a6 6 0 0 1 9.5-4.9" />
      <rect x="13.5" y="15" width="8" height="6" rx="1" />
      <path d="M16 15v-1.5h3V15" />
      <path d="M13.5 17.8h8" />
    </svg>
  );
}

/** What the person adds under "Files": pictures from the computer or links to homes. */
export type InspirationItem = { id: string; kind: "image" | "link"; url: string; name: string };

type RowKey = "work" | "files";

/**
 * The "+" button at the left of the chat box. It opens a small window with
 * menu rows: "Nekreta Work" (other versions of Nekreta to switch to) and
 * "Files" (pictures and links of homes the next home should look like).
 * Hovering a row opens its second window; clicking the row keeps it open
 * when the mouse moves away, like ordinary menus.
 */
export function ComposerMenu({
  audience,
  onAddImages,
  onAddLink,
}: {
  audience: ChatAudience;
  onAddImages?: (files: File[]) => void;
  onAddLink?: (url: string) => void;
}) {
  const t = useTranslations("assistant");
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<RowKey | null>(null);
  const [pinned, setPinned] = useState<RowKey | null>(null);
  const [linkDraft, setLinkDraft] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    function shut() {
      setOpen(false);
      setHovered(null);
      setPinned(null);
      setLinkDraft(null);
    }
    function onPointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) shut();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") shut();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
    setHovered(null);
    setPinned(null);
    setLinkDraft(null);
  }

  const shown: RowKey | null = hovered ?? pinned;
  const broker = audience === "broker";
  const PictureIcon = broker ? SeekerIcon : WorkerIcon;
  // Brand names, the same in every language.
  const pictureLabel = broker ? "Nekreta" : "Nekreta Work";
  // The versions to switch to. Later: property managers, landlords, builders ...
  const options: { href: "/broker" | "/assistant"; icon: ComponentType<IconProps>; title: string; text: string }[] = broker
    ? [{ href: "/assistant", icon: SeekerIcon, title: t("forSeekers"), text: t("forSeekersText") }]
    : [{ href: "/broker", icon: BrokerIcon, title: t("forBrokers"), text: t("forBrokersText") }];

  const rowClass = (key: RowKey) =>
    cn(
      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] hover:bg-muted focus-visible:bg-muted focus-visible:outline-none dark:hover:bg-white/10 dark:focus-visible:bg-white/10",
      shown === key && "bg-muted dark:bg-white/10",
    );
  const itemClass =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] hover:bg-muted focus-visible:bg-muted focus-visible:outline-none dark:hover:bg-white/10 dark:focus-visible:bg-white/10";
  // The second window sits right next to its row. The left padding is an invisible
  // bridge, so moving the mouse from the row into the window doesn't close it.
  const subClass = "absolute left-full top-0 z-10 pl-3.5";
  const panelClass = "w-60 rounded-2xl border border-border bg-popover p-1.5 shadow-xl dark:bg-neutral-800";

  function submitLink() {
    const value = (linkDraft ?? "").trim();
    if (!value) return;
    const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    onAddLink?.(url);
    close();
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("composerMenu")}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open && "bg-muted text-foreground",
        )}
      >
        <Plus className={cn("h-5 w-5 transition-transform", open && "rotate-45")} aria-hidden="true" />
      </button>

      {/* Hidden picker for pictures saved on the computer. */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          if (files.length > 0) onAddImages?.(files);
          event.target.value = "";
          close();
        }}
      />

      {open && (
        <div className="motion-ok pop-up absolute bottom-full left-0 z-50 mb-3 origin-bottom-left">
          {/* Window 1: menu rows. */}
          <div className={panelClass}>
            {/* Nekreta Work: the other versions of Nekreta. */}
            <div className="relative" onMouseEnter={() => setHovered("work")} onMouseLeave={() => setHovered(null)}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={shown === "work"}
                onClick={() => setPinned((value) => (value === "work" ? null : "work"))}
                className={rowClass("work")}
              >
                <PictureIcon className="h-5 w-5 shrink-0" />
                <span className="flex-1 whitespace-nowrap">{pictureLabel}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
              {shown === "work" && (
                <div className={subClass}>
                  <div role="menu" aria-label={pictureLabel} className={`motion-ok pop-side origin-left ${panelClass}`}>
                    {options.map((option) => {
                      const OptionIcon = option.icon;
                      return (
                        <ChatSwitchLink
                          key={option.href}
                          href={option.href}
                          role="menuitem"
                          onClick={close}
                          title={option.text}
                          className={itemClass}
                        >
                          <OptionIcon className="h-5 w-5 shrink-0" />
                          <span className="min-w-0 flex-1 truncate">{option.title}</span>
                        </ChatSwitchLink>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Files: pictures and links of homes to use as inspiration. */}
            <div className="relative" onMouseEnter={() => setHovered("files")} onMouseLeave={() => setHovered(null)}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={shown === "files"}
                onClick={() => setPinned((value) => (value === "files" ? null : "files"))}
                className={rowClass("files")}
              >
                <FolderOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="flex-1 whitespace-nowrap">{t("files")}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
              {shown === "files" && (
                <div className={subClass}>
                  <div role="menu" aria-label={t("files")} className={`motion-ok pop-side origin-left ${panelClass}`}>
                    <button type="button" role="menuitem" onClick={() => fileRef.current?.click()} className={itemClass}>
                      <ImagePlus className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{t("filesImages")}</span>
                    </button>
                    {linkDraft === null ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setPinned("files");
                          setLinkDraft("");
                        }}
                        className={itemClass}
                      >
                        <Link2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{t("filesLink")}</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 px-1.5 py-1.5">
                        <input
                          autoFocus
                          type="url"
                          value={linkDraft}
                          onChange={(event) => setLinkDraft(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              submitLink();
                            }
                          }}
                          placeholder={t("filesLinkPlaceholder")}
                          aria-label={t("filesLink")}
                          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-foreground"
                        />
                        <button
                          type="button"
                          onClick={submitLink}
                          className="shrink-0 rounded-lg bg-foreground px-2.5 py-1.5 text-sm font-medium text-background"
                        >
                          {t("filesLinkAdd")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
