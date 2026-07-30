export type ZeroMarketQuote = {
  symbol: string;
  price: number | null;
  change24h: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  sources: string[];
  inLiveFeed: boolean;
};

export type BrokerUniverseRow = {
  symbol: string;
  base: string;
  quote: string;
  category: string;
  statusLabel: string;
  spotAllowed: boolean;
  sources: string[];
  price: number | null;
  change24h: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  spreadPct: number | null;
  inLiveFeed: boolean;
};

export type BrokerUniversePage = {
  total: number;
  page: number;
  limit: number;
  categories: Record<string, number>;
  rows: BrokerUniverseRow[];
  feedSymbols: string[];
  updatedAt: string;
  online: boolean;
};

type RawBrokerRow = {
  symbol: string;
  base: string;
  quote: string;
  category: string;
  statusLabel: string;
  spotAllowed: boolean;
  sources?: string[];
  price: number | null;
  change24hPct: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  spreadPct: number | null;
};

function upstream(): string {
  return (
    process.env.MARKET_DATA_UPSTREAM?.replace(/\/$/, "") ??
    "http://127.0.0.1:5010"
  );
}

export async function fetchZeroMarketFeedSymbols(): Promise<Set<string>> {
  try {
    const res = await fetch(`${upstream()}/symbols`, { cache: "no-store" });
    if (!res.ok) return new Set();
    const data = (await res.json()) as { symbols?: string[] };
    return new Set(data.symbols ?? []);
  } catch {
    return new Set();
  }
}

export async function checkZeroMarketHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${upstream()}/symbols`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchBrokerUniversePage(params: {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  spotOnly?: boolean;
}): Promise<BrokerUniversePage> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(10, params.limit ?? 50));
  const sp = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    spotOnly: params.spotOnly !== false ? "1" : "0",
  });
  if (params.q?.trim()) sp.set("q", params.q.trim());
  if (params.category?.trim()) sp.set("category", params.category.trim());

  const [res, feed, online] = await Promise.all([
    fetch(`${upstream()}/broker/universe?${sp}`, { cache: "no-store" }),
    fetchZeroMarketFeedSymbols(),
    checkZeroMarketHealth(),
  ]);

  if (!res.ok) {
    throw new Error(`Zero Market HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    total?: number;
    page?: number;
    limit?: number;
    categories?: Record<string, number>;
    rows?: RawBrokerRow[];
  };

  const rows = (data.rows ?? []).map((r) => ({
    symbol: r.symbol,
    base: r.base,
    quote: r.quote,
    category: r.category,
    statusLabel: r.statusLabel,
    spotAllowed: r.spotAllowed,
    sources: r.sources ?? [],
    price: r.price,
    change24h: r.change24hPct,
    volume24hQuote: r.volume24hQuote,
    bid: r.bid,
    ask: r.ask,
    spreadPct: r.spreadPct,
    inLiveFeed: feed.has(r.symbol),
  }));

  return {
    total: data.total ?? rows.length,
    page: data.page ?? page,
    limit: data.limit ?? limit,
    categories: data.categories ?? {},
    rows,
    feedSymbols: [...feed],
    updatedAt: new Date().toISOString(),
    online,
  };
}

export async function fetchZeroMarketQuotes(
  symbols: string[],
): Promise<Record<string, ZeroMarketQuote>> {
  if (symbols.length === 0) return {};
  const page = await fetchBrokerUniversePage({
    page: 1,
    limit: Math.min(100, symbols.length),
    q: symbols[0],
    spotOnly: true,
  });
  const feed = new Set(page.feedSymbols);
  const wanted = new Set(symbols);
  const out: Record<string, ZeroMarketQuote> = {};
  for (const r of page.rows) {
    if (!wanted.has(r.symbol)) continue;
    out[r.symbol] = {
      symbol: r.symbol,
      price: r.price,
      change24h: r.change24h,
      volume24hQuote: r.volume24hQuote,
      bid: r.bid,
      ask: r.ask,
      sources: r.sources,
      inLiveFeed: feed.has(r.symbol),
    };
  }
  return out;
}

export const CATEGORY_LABELS: Record<string, string> = {
  stable_quote: "USDT",
  btc_quote: "BTC",
  eth_quote: "ETH",
  fiat_quote: "Fiat",
  other_quote: "Other",
};
