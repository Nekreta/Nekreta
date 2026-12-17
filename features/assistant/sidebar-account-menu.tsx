"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { History, LogOut, Settings, User } from "lucide-react";

import { useAccount } from "@/components/account-provider";
import { Link } from "@/i18n/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { SignInForm } from "@/features/account/sign-in-form";
import { SignOutConfirm, SIGN_OUT_ITEM_CLASS } from "@/components/sign-out-confirm";

/**
 * Profile circle with the first letter of the name the person goes by (falls
 * back to the first letter of the email). Uploaded profile pictures can
 * replace this later.
 */
export function AccountAvatar({ className = "h-8 w-8 text-sm" }: { className?: string }) {
  const { account } = useAccount();
  const source = account?.displayName ?? account?.firstName ?? account?.email ?? "";
  const letter = source.trim().charAt(0).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full border border-border bg-muted font-semibold text-foreground ${className}`}
    >
      {letter}
    </span>
  );
}

/** compact: only the profile circle, for the collapsed menu rail. */
export function SidebarAccountMenu({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("accountMenu");
  const { account, isLoading, signOut } = useAccount();
  const [open, setOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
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

  if (isLoading) {
    return <div className={compact ? "h-10 w-10" : "h-14"} aria-hidden="true" />;
  }

  if (!account) {
    return (
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          aria-label={compact ? t("signIn") : undefined}
          title={compact ? t("signIn") : undefined}
          className={compact ? "flex h-10 w-10 items-center justify-center rounded-xl hover:bg-muted" : "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-[15px] hover:bg-muted dark:bg-neutral-800 dark:hover:bg-neutral-700"}
        >
          <AccountAvatar className={compact ? undefined : "h-9 w-9 text-[15px]"} />
          {!compact && <span className="font-medium">{t("signIn")}</span>}
        </button>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("signInTitle")}</DialogTitle>
            <DialogDescription>{t("signInDescription")}</DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <SignInForm onSuccess={() => setDialogOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const itemClass =
    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

  return (
    <div ref={rootRef} className="relative">
      <SignOutConfirm open={confirmSignOut} onOpenChange={setConfirmSignOut} onConfirm={() => void signOut()} />
      {open && (
        <div
          role="menu"
          aria-label={t("menuLabel")}
          className={compact ? "motion-ok pop-side origin-bottom-left absolute bottom-0 left-full z-50 ml-2 w-60 rounded-xl border border-border bg-background p-1.5 shadow-lg" : "motion-ok pop-up origin-bottom absolute bottom-full left-0 right-0 z-50 mb-2 rounded-xl border border-border bg-background p-1.5 shadow-lg"}
        >
          <div className="flex items-center gap-3 px-3 py-2">
            <AccountAvatar />
            <span className="min-w-0 truncate text-sm font-medium">{account.displayName ?? account.email}</span>
          </div>
          <div className="my-1 h-px bg-border" />
          <Link href="/profile" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
            <User className="h-4 w-4" aria-hidden="true" />
            {t("profile")}
          </Link>
          <Link href="/settings" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
            <Settings className="h-4 w-4" aria-hidden="true" />
            {t("settings")}
          </Link>
          <Link href="/my-searches" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
            <History className="h-4 w-4" aria-hidden="true" />
            {t("mySearches")}
          </Link>
          <div className="my-1 h-px bg-border" />
          <button
            type="button"
            role="menuitem"
            className={SIGN_OUT_ITEM_CLASS}
            onClick={() => {
              setOpen(false);
              setConfirmSignOut(true);
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t("signOut")}
          </button>
        </div>
      )}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        aria-label={compact ? (account.displayName ?? account.email ?? undefined) : undefined}
        className={compact ? "flex h-10 w-10 items-center justify-center rounded-xl hover:bg-muted" : "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-muted dark:bg-neutral-800 dark:hover:bg-neutral-700"}
      >
        <AccountAvatar className={compact ? undefined : "h-9 w-9 text-[15px]"} />
        {!compact && <span className="min-w-0 truncate text-base font-semibold">{account.displayName ?? account.email}</span>}
      </button>
    </div>
  );
}
