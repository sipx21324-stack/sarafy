export type BookLevel = { price: number; qty: number };

export type OrderBookSnapshot = {
  symbol: string;
  bids: BookLevel[];
  asks: BookLevel[];
  source?: string;
  timestamp?: number;
};

export type MarketTicker = {
  symbol: string;
  price: number | null;
  change24h: number | null;
  high24h: number | null;
  low24h: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
};

export type RecentTrade = {
  id: string;
  price: number;
  qty: number;
  time: number;
  side: "buy" | "sell";
};

const MARKET_API =
  process.env.NEXT_PUBLIC_MARKET_DATA_URL ?? "/api/market";

export async function fetchOrderBook(
  symbol: string,
): Promise<OrderBookSnapshot | null> {
  const base = MARKET_API.replace(/\/$/, "");
  const res = await fetch(
    `${base}/depth/${encodeURIComponent(symbol)}`,
    { cache: "no-store" },
  );
  if (!res.ok) return null;
  return (await res.json()) as OrderBookSnapshot;
}

export async function fetchMarketTicker(
  symbol: string,
): Promise<MarketTicker | null> {
  const res = await fetch(
    `/api/markets/zero-market`,
    { cache: "no-store" },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    markets?: Array<{
      symbol: string;
      priceUsdt: number | null;
      change24h: number | null;
      volume24hQuote: number | null;
      bid: number | null;
      ask: number | null;
    }>;
  };
  const row = data.markets?.find((m) => m.symbol === symbol);
  if (!row) return null;
  return {
    symbol,
    price: row.priceUsdt,
    change24h: row.change24h,
    high24h: null,
    low24h: null,
    volume24hQuote: row.volume24hQuote,
    bid: row.bid,
    ask: row.ask,
  };
}

export async function fetchRecentTrades(
  symbol: string,
  limit = 40,
): Promise<RecentTrade[]> {
  const q = new URLSearchParams({ symbol, limit: String(limit) });
  const res = await fetch(`/api/markets/trades?${q}`, { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { trades?: RecentTrade[] };
  return data.trades ?? [];
}

export async function fetchZeroMarkets(): Promise<{
  markets: import("@/lib/zero-market-majors").ZeroMarketMajorRow[];
  updatedAt: string;
  source?: string;
}> {
  const res = await fetch("/api/markets/zero-market", { cache: "no-store" });
  if (!res.ok) return { markets: [], updatedAt: "" };
  return (await res.json()) as {
    markets: import("@/lib/zero-market-majors").ZeroMarketMajorRow[];
    updatedAt: string;
    source?: string;
  };
}
