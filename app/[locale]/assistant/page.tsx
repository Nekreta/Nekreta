import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { AssistantChat } from "@/features/assistant/assistant-chat";
import { ChatIntro } from "@/features/assistant/work-intro";
import { ComingSoon } from "@/features/home/coming-soon";
import { isSeekerChatOpen } from "@/lib/launch";

// Checked on every visit, so the chat opens by itself at the launch time.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: requested } = await params;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  if (!isSeekerChatOpen()) {
    const soon = await getTranslations({ locale, namespace: "comingSoon" });
    return { title: soon("metaTitle"), description: soon("text") };
  }
  const t = await getTranslations({ locale, namespace: "assistant" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

/** Realt AI for home seekers: opens with the REALT AI intro, then the chat. */
export default function AssistantPage() {
  // Before the launch the live site shows "coming soon" instead of the chat.
  if (!isSeekerChatOpen()) return <ComingSoon />;
  return (
    <>
      <ChatIntro audience="seeker" />
      <AssistantChat />
    </>
  );
}
