import { NextResponse } from "next/server";
import { z } from "zod";

import { BOIO_SOURCE_URL, electricityEstimateFor } from "@/lib/electricity/boio";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60_000;

const querySchema = z.object({ place: z.string().trim().min(1).max(80) });

/** Typical electricity cost in the home's municipality, for the decision report. */
export async function GET(request: Request) {
  const { allowed } = await checkRateLimit(`electricity:${getClientKey(request)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const parsed = querySchema.safeParse({ place: new URL(request.url).searchParams.get("place") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const estimate = await electricityEstimateFor(parsed.data.place);
  if (!estimate) return NextResponse.json({ estimate: null }, { status: 200 });
  return NextResponse.json({ estimate, sourceUrl: BOIO_SOURCE_URL }, { status: 200 });
}
