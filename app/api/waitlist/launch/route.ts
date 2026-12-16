import { NextResponse } from "next/server";

import { getSupabaseClient, isSupabaseConfigured } from "@/services/persistence/supabase/client";
import { sendEmailBatch } from "@/lib/email/resend";
import {
  LAUNCH_AT,
  WAITLIST_MAIL_FROM,
  WAITLIST_REPLY_TO,
  launchEmail,
  unsubscribeHeaders,
} from "@/lib/email/waitlist-emails";

/**
 * Launch-day email to everyone on the waitlist. Vercel Cron calls this every
 * morning in February 2027 (see vercel.json); it does nothing before the launch
 * time and only emails people who haven't had it yet and haven't unsubscribed,
 * so running it again is safe. Each run sends at most LAUNCH_EMAILS_PER_RUN
 * emails (Resend's free plan allows 100 a day), so a long list goes out over
 * several mornings.
 *
 * Protected by CRON_SECRET: Vercel sends it as "Authorization: Bearer <secret>".
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (Date.now() < LAUNCH_AT.getTime()) {
    return NextResponse.json({ ok: true, skipped: "before launch" });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const limit = Math.max(1, Math.min(Number(process.env.LAUNCH_EMAILS_PER_RUN) || 100, 1000));
  const supabase = getSupabaseClient();
  const { data: people, error } = await supabase
    .from("waitlist")
    .select("id, email, locale, unsubscribe_token")
    .is("launch_sent_at", null)
    .is("unsubscribed_at", null)
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) {
    return NextResponse.json({ error: "Could not read the waitlist." }, { status: 500 });
  }

  const list = people ?? [];
  let sent = 0;
  for (let i = 0; i < list.length; i += 100) {
    const chunk = list.slice(i, i + 100);
    const ok = await sendEmailBatch(
      chunk.map((person) => {
        const email = launchEmail(person.locale, person.unsubscribe_token);
        return {
          from: WAITLIST_MAIL_FROM,
          to: [person.email],
          reply_to: WAITLIST_REPLY_TO,
          subject: email.subject,
          html: email.html,
          text: email.text,
          headers: unsubscribeHeaders(person.unsubscribe_token),
        };
      }),
    );
    if (!ok) break;
    await supabase
      .from("waitlist")
      .update({ launch_sent_at: new Date().toISOString() })
      .in("id", chunk.map((person) => person.id));
    sent += chunk.length;
  }

  return NextResponse.json({ ok: true, sent });
}
