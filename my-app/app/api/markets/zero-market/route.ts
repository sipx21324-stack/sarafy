import { NextResponse } from "next/server";
import { fetchZeroMarketMajors } from "@/lib/zero-market-majors";

export const dynamic = "force-dynamic";

const MARKET_UPSTREAM =
  process.env.MARKET_DATA_UPSTREAM ?? "http://127.0.0.1:5010";

const CACHE_MS = 2_000;
let cache: { at: number; body: Awaited<ReturnType<typeof fetchZeroMarketMajors>> } | null =
  null;

export async function GET() {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_MS) {
    return NextResponse.json(cache.body, {
      headers: { "X-Cache": "HIT", "Cache-Control": "no-store" },
    });
  }

  try {
    const body = await fetchZeroMarketMajors(MARKET_UPSTREAM);
    cache = { at: now, body };
    return NextResponse.json(body, {
      headers: { "X-Cache": "MISS", "Cache-Control": "no-store" },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Zero Market fetch failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
