import {
  getTradeableCatalog,
  type ExchangeSymbol,
} from "./tradeables-config";

type BrokerRow = {
  symbol: string;
  price: number | null;
  change24hPct: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  sources?: string[];
};

export type TradeableRow = ReturnType<typeof getTradeableCatalog>[number] & {
  priceUsdt: number | null;
  change24h: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  sources: string[];
};

function marketUpstream(): string {
  return (
    process.env.MARKET_DATA_UPSTREAM?.replace(/\/$/, "") ??
    "http://127.0.0.1:5010"
  );
}

async function fetchFeedSymbols(): Promise<string[]> {
  const res = await fetch(`${marketUpstream()}/symbols`, { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { symbols?: string[] };
  return data.symbols ?? [];
}

async function fetchQuote(symbol: ExchangeSymbol): Promise<BrokerRow | null> {
  const url = `${marketUpstream()}/broker/universe?q=${encodeURIComponent(symbol)}&limit=12&spotOnly=1`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as { rows?: BrokerRow[] };
  return data.rows?.find((r) => r.symbol === symbol) ?? data.rows?.[0] ?? null;
}

export async function fetchTradeablesWithQuotes(): Promise<{
  items: TradeableRow[];
  feedSymbols: string[];
  updatedAt: string;
  source: "market-data";
}> {
  const feedSymbols = await fetchFeedSymbols();
  const catalog = getTradeableCatalog(feedSymbols);

  const items = await Promise.all(
    catalog.map(async (row) => {
      const q = await fetchQuote(row.symbol);
      return {
        ...row,
        priceUsdt: q?.price ?? null,
        change24h: q?.change24hPct ?? null,
        volume24hQuote: q?.volume24hQuote ?? null,
        bid: q?.bid ?? null,
        ask: q?.ask ?? null,
        sources: q?.sources ?? [],
      };
    }),
  );

  return {
    items,
    feedSymbols,
    updatedAt: new Date().toISOString(),
    source: "market-data",
  };
}
