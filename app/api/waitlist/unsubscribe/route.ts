import { NextResponse } from "next/server";
import { z } from "zod";

import { getSupabaseClient, isSupabaseConfigured } from "@/services/persistence/supabase/client";

/**
 * The "Unsubscribe" link in waitlist emails. GET is the link people click;
 * POST is the one-click unsubscribe that Gmail and Apple Mail send.
 */
const tokenSchema = z.string().uuid();

async function unsubscribe(token: string | null): Promise<boolean> {
  const parsed = tokenSchema.safeParse(token);
  if (!parsed.success || !isSupabaseConfigured()) return false;
  const { error } = await getSupabaseClient()
    .from("waitlist")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("unsubscribe_token", parsed.data)
    .is("unsubscribed_at", null);
  return !error;
}

function page(ok: boolean) {
  const title = ok ? "Du är avregistrerad" : "Länken fungerade inte";
  const text = ok
    ? "Du får inga fler mejl från Nekretas kölista. / You won't get any more emails from the Nekreta waitlist."
    : "Länken är ogiltig eller gammal. Mejla support@nekreta.com så hjälper vi dig. / The link is invalid. Email support@nekreta.com and we'll help.";
  return new NextResponse(
    `<!DOCTYPE html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#000;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<main style="max-width:420px;padding:32px;text-align:center;"><h1 style="font-size:24px;font-weight:600;margin:0 0 12px;">${title}</h1>
<p style="color:#a1a1aa;line-height:1.6;margin:0 0 24px;">${text}</p>
<a href="/" style="display:inline-block;background:#fff;color:#000;border-radius:999px;padding:12px 24px;text-decoration:none;font-weight:600;">Nekreta</a></main></body></html>`,
    { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  return page(await unsubscribe(token));
}

export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const ok = await unsubscribe(token);
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
}
