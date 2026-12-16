"use client";

import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Red on hover, so it is clear that this item signs you out. */
export const SIGN_OUT_ITEM_CLASS =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-red-600 hover:text-white focus-visible:bg-red-600 focus-visible:text-white focus-visible:outline-none";

/** Asks "Do you want to sign out?" before signing out. */
export function SignOutConfirm({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("accountMenu");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("signOutConfirmTitle")}</DialogTitle>
          <DialogDescription>{t("signOutConfirmText")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => onOpenChange(false)}
            className="rounded-full border border-border px-5 py-2 text-sm font-medium hover:bg-muted dark:bg-neutral-800 dark:hover:bg-neutral-700"
          >
            {t("signOutCancel")}
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
            className="rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            {t("signOut")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
