import { NextResponse } from "next/server";
import {
  checkZeroMarketHealth,
  fetchZeroMarketFeedSymbols,
  fetchZeroMarketQuotes,
} from "@/lib/zero-market";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("symbols") ?? "";
  const symbols = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (symbols.length === 0) {
    return NextResponse.json(
      { message: "symbols query required, e.g. ?symbols=BTC/USDT,ETH/USDT" },
      { status: 400 },
    );
  }

  if (symbols.length > 50) {
    return NextResponse.json({ message: "max 50 symbols" }, { status: 400 });
  }

  try {
    const [quotes, feedSymbols, online] = await Promise.all([
      fetchZeroMarketQuotes(symbols),
      fetchZeroMarketFeedSymbols(),
      checkZeroMarketHealth(),
    ]);

    return NextResponse.json(
      {
        quotes,
        feedSymbols: [...feedSymbols],
        updatedAt: new Date().toISOString(),
        source: "zero-market",
        online,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Zero Market unavailable";
    return NextResponse.json({ message }, { status: 502 });
  }
}
