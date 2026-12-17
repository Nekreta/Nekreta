"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

type Status = "idle" | "sending" | "success" | "error";

const FIELD_CLASS =
  "mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none";

/** A short form for companies that want to work with Realt AI. Sends to /api/partner. */
export function PartnerForm() {
  const t = useTranslations("home.partner");
  const locale = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          company: data.get("company"),
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"),
          locale,
        }),
      });

      if (response.ok) {
        form.reset();
        setStatus("success");
        return;
      }

      setMessage(response.status === 400 ? t("invalid") : t("error"));
      setStatus("error");
    } catch {
      setMessage(t("error"));
      setStatus("error");
    }
  }

  if (status === "success") {
    return <p className="text-lg text-foreground">{t("success")}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-xl text-left" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          {t("name")}
          <input name="name" required maxLength={100} autoComplete="name" className={FIELD_CLASS} />
        </label>
        <label className="block text-sm font-medium">
          {t("company")}
          <input name="company" required maxLength={150} autoComplete="organization" className={FIELD_CLASS} />
        </label>
      </div>
      <label className="mt-5 block text-sm font-medium">
        {t("email")}
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          className={FIELD_CLASS}
        />
      </label>
      <label className="mt-5 block text-sm font-medium">
        {t("message")}
        <textarea name="message" required minLength={10} maxLength={2000} rows={5} className={FIELD_CLASS} />
      </label>

      {/* Honeypot: hidden from people, filled in only by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-8 flex flex-col items-start gap-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center rounded-full bg-foreground px-7 py-3.5 text-base font-semibold text-background transition-[opacity,background-color] hover:opacity-90 disabled:opacity-60 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700 dark:hover:opacity-100"
        >
          {status === "sending" ? t("sending") : t("submit")}
        </button>
        {status === "error" && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
