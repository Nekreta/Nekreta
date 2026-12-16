import { NextResponse } from "next/server";
import { z } from "zod";

import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { getSupabaseClient, isSupabaseConfigured } from "@/services/persistence/supabase/client";
import { sendEmail } from "@/lib/email/resend";
import {
  WAITLIST_MAIL_FROM,
  WAITLIST_REPLY_TO,
  unsubscribeHeaders,
  welcomeEmail,
} from "@/lib/email/waitlist-emails";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  locale: z.string().max(10).optional(),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().optional(),
});

export async function POST(request: Request) {
  const { allowed } = await checkRateLimit(
    `waitlist:${getClientKey(request)}`,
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
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "The waitlist is not available right now." }, { status: 503 });
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("waitlist")
    .insert({ email: parsed.data.email, locale: parsed.data.locale ?? null })
    .select("id, unsubscribe_token")
    .single();

  // 23505 = already on the list: treat as success, without revealing it (and no second welcome email).
  if (error && error.code !== "23505") {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  // New on the list: send the welcome email. The signup is already saved, so a failed email never fails the form.
  if (data) {
    const email = welcomeEmail(parsed.data.locale, data.unsubscribe_token);
    const sent = await sendEmail({
      from: WAITLIST_MAIL_FROM,
      to: [parsed.data.email],
      reply_to: WAITLIST_REPLY_TO,
      subject: email.subject,
      html: email.html,
      text: email.text,
      headers: unsubscribeHeaders(data.unsubscribe_token),
    });
    if (sent) {
      await supabase.from("waitlist").update({ welcome_sent_at: new Date().toISOString() }).eq("id", data.id);
    }
  }

  return NextResponse.json({ ok: true });
}
