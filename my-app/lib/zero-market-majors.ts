/** ۷ جفت major — همسان با Zero Market / auto-trade */
export const MAJOR_SYMBOLS = [
  "BTC/USDT",
  "ETH/USDT",
  "SOL/USDT",
  "BNB/USDT",
  "XRP/USDT",
  "DOGE/USDT",
  "AVAX/USDT",
] as const;

export type MajorSymbol = (typeof MAJOR_SYMBOLS)[number];

const META: Record<
  string,
  { nameFa: string; nameEn: string; gradient: string; accent: string }
> = {
  BTC: {
    nameFa: "بیت‌کوین",
    nameEn: "Bitcoin",
    gradient: "from-amber-400 to-orange-500",
    accent: "text-amber-400",
  },
  ETH: {
    nameFa: "اتریوم",
    nameEn: "Ethereum",
    gradient: "from-indigo-400 to-violet-500",
    accent: "text-indigo-400",
  },
  SOL: {
    nameFa: "سولانا",
    nameEn: "Solana",
    gradient: "from-fuchsia-400 to-purple-500",
    accent: "text-fuchsia-400",
  },
  BNB: {
    nameFa: "بایننس",
    nameEn: "BNB",
    gradient: "from-yellow-400 to-amber-500",
    accent: "text-yellow-400",
  },
  XRP: {
    nameFa: "ریپل",
    nameEn: "XRP",
    gradient: "from-slate-300 to-zinc-400",
    accent: "text-slate-300",
  },
  DOGE: {
    nameFa: "دوج‌کوین",
    nameEn: "Dogecoin",
    gradient: "from-amber-300 to-yellow-500",
    accent: "text-amber-300",
  },
  AVAX: {
    nameFa: "آوالانچ",
    nameEn: "Avalanche",
    gradient: "from-red-400 to-rose-500",
    accent: "text-red-400",
  },
};

export type ZeroMarketMajorRow = {
  symbol: MajorSymbol;
  base: string;
  nameFa: string;
  nameEn: string;
  gradient: string;
  accent: string;
  priceUsdt: number | null;
  change24h: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  sources: string[];
};

type BrokerRow = {
  symbol: string;
  price: number | null;
  change24hPct: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  sources?: string[];
};

async function fetchMajorQuote(
  upstream: string,
  symbol: MajorSymbol,
): Promise<BrokerRow | null> {
  const url = `${upstream.replace(/\/$/, "")}/broker/universe?q=${encodeURIComponent(symbol)}&limit=12&spotOnly=1`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as { rows?: BrokerRow[] };
  return data.rows?.find((r) => r.symbol === symbol) ?? data.rows?.[0] ?? null;
}

export async function fetchZeroMarketMajors(
  upstream: string,
): Promise<{
  markets: ZeroMarketMajorRow[];
  updatedAt: string;
  source: "zero-market";
}> {
  const rows = await Promise.all(
    MAJOR_SYMBOLS.map(async (symbol) => {
      const base = symbol.split("/")[0]!;
      const meta = META[base] ?? {
        nameFa: base,
        nameEn: base,
        gradient: "from-cyan-400 to-blue-500",
        accent: "text-cyan-400",
      };
      const q = await fetchMajorQuote(upstream, symbol);
      return {
        symbol,
        base,
        nameFa: meta.nameFa,
        nameEn: meta.nameEn,
        gradient: meta.gradient,
        accent: meta.accent,
        priceUsdt: q?.price ?? null,
        change24h: q?.change24hPct ?? null,
        volume24hQuote: q?.volume24hQuote ?? null,
        bid: q?.bid ?? null,
        ask: q?.ask ?? null,
        sources: q?.sources ?? [],
      } satisfies ZeroMarketMajorRow;
    }),
  );

  return {
    markets: rows,
    updatedAt: new Date().toISOString(),
    source: "zero-market",
  };
}
