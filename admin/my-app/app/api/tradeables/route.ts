import { fetchTradeablesWithQuotes } from "@/lib/tradeables-market";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const body = await fetchTradeablesWithQuotes();
    return NextResponse.json(body, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "دریافت لیست تریدبل ناموفق بود";
    return NextResponse.json({ message }, { status: 502 });
  }
}
