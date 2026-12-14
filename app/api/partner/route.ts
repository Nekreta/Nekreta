import { NextResponse } from "next/server";
import { z } from "zod";

import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { getSupabaseClient, isSupabaseConfigured } from "@/services/persistence/supabase/client";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

const bodySchema = z.object({
  name: z.string().trim().min(1).max(100),
  company: z.string().trim().min(1).max(150),
  email: z.string().trim().toLowerCase().email().max(254),
  message: z.string().trim().min(10).max(2000),
  locale: z.string().max(10).optional(),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().optional(),
});

export async function POST(request: Request) {
  const { allowed } = await checkRateLimit(
    `partner:${getClientKey(request)}`,
    RATE_LIMIT,
    RATE_WINDOW_MS,
  );
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the fields and try again." }, { status: 400 });
  }

  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "The contact form is not available right now." }, { status: 503 });
  }

  const { error } = await getSupabaseClient()
    .from("partner_inquiries")
    .insert({
      name: parsed.data.name,
      company: parsed.data.company,
      email: parsed.data.email,
      message: parsed.data.message,
      locale: parsed.data.locale ?? null,
    });

  if (error) {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  // The inquiry is already saved, so a failed email must not fail the form.
  await notifyPartnerInbox(parsed.data);

  return NextResponse.json({ ok: true });
}

const PARTNER_INBOX = "partnerships@realtai.tech";
const MAIL_FROM = "Realt AI <partnerships@realtai.tech>";

type PartnerInquiry = {
  name: string;
  company: string;
  email: string;
  message: string;
  locale?: string;
};

/** Sends the inquiry to the partnerships inbox through Resend. Needs RESEND_API_KEY on the server. */
async function notifyPartnerInbox(inquiry: PartnerInquiry) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY is not set: the partner inquiry was saved but not emailed.");
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: [PARTNER_INBOX],
        reply_to: inquiry.email,
        subject: `Samarbetsförfrågan från ${inquiry.company}`,
        text: [
          `Namn: ${inquiry.name}`,
          `Företag: ${inquiry.company}`,
          `E-post: ${inquiry.email}`,
          `Språk: ${inquiry.locale ?? "okänt"}`,
          "",
          inquiry.message,
        ].join("\n"),
      }),
    });
    if (!response.ok) {
      console.error("Partner inquiry email failed with status", response.status);
    }
  } catch (error) {
    console.error("Partner inquiry email failed", error);
  }
}
