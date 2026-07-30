import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MEXC_API = "https://api.mexc.com";

type AggTrade = {
  a: number;
  p: string;
  q: string;
  T: number;
  m: boolean;
};

let cache: { key: string; at: number; trades: unknown[] } | null = null;
const CACHE_MS = 2_000;

function toMexcSymbol(symbol: string): string {
  return symbol.replace(/\//g, "").toUpperCase();
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const symbol = url.searchParams.get("symbol") ?? "BTC/USDT";
  const limit = Math.min(100, Math.max(5, Number(url.searchParams.get("limit") ?? 40)));
  const cacheKey = `${symbol}:${limit}`;
  const now = Date.now();

  if (cache && cache.key === cacheKey && now - cache.at < CACHE_MS) {
    return NextResponse.json(
      { symbol, trades: cache.trades },
      { headers: { "X-Cache": "HIT" } },
    );
  }

  try {
    const mexcSymbol = toMexcSymbol(symbol);
    const res = await fetch(
      `${MEXC_API}/api/v3/aggTrades?symbol=${encodeURIComponent(mexcSymbol)}&limit=${limit}`,
      { cache: "no-store" },
    );
    if (!res.ok) {
      return NextResponse.json(
        { error: `MEXC aggTrades ${res.status}` },
        { status: 502 },
      );
    }

    const rows = (await res.json()) as AggTrade[];
    const trades = (Array.isArray(rows) ? rows : []).map((t, i) => ({
      id: String(t.a ?? `${t.T}-${i}`),
      price: Number(t.p),
      qty: Number(t.q),
      time: t.T,
      side: t.m ? ("sell" as const) : ("buy" as const),
    }));

    cache = { key: cacheKey, at: now, trades };
    return NextResponse.json(
      { symbol, trades },
      { headers: { "X-Cache": "MISS" } },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "trades fetch failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
