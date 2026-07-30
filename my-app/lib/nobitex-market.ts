const NOBITEX_STATS_URL = "https://apiv2.nobitex.ir/market/stats";

export type NobitexStatRow = {
  isClosed?: boolean;
  latest?: string;
  dayLow?: string;
  dayHigh?: string;
  dayChange?: string;
  volumeSrc?: string;
  volumeDst?: string;
};

export type NobitexStatsResponse = {
  status: string;
  stats: Record<string, NobitexStatRow>;
};

export type LiveMarketRow = {
  symbol: "BTC" | "USDT" | "TRX";
  pairIrt: string;
  nameFa: string;
  nameEn: string;
  priceIrt: number | null;
  priceUsdt: number | null;
  change24h: number | null;
  high24h: number | null;
  low24h: number | null;
  volumeIrt: number | null;
  closed: boolean;
};

const MARKET_CONFIG: {
  symbol: LiveMarketRow["symbol"];
  irtKey: string;
  usdtKey?: string;
  nameFa: string;
  nameEn: string;
}[] = [
  { symbol: "BTC", irtKey: "btc-rls", usdtKey: "btc-usdt", nameFa: "بیت‌کوین", nameEn: "Bitcoin" },
  { symbol: "USDT", irtKey: "usdt-rls", nameFa: "تتر", nameEn: "Tether" },
  { symbol: "TRX", irtKey: "trx-rls", usdtKey: "trx-usdt", nameFa: "ترون", nameEn: "TRON" },
];

function parseNum(value: string | undefined): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** نوبیتکس قیمت را به ریال برمی‌گرداند — نمایش تومان = ÷۱۰ */
export function rialToToman(rial: number): number {
  return rial / 10;
}

async function fetchStats(
  srcCurrency: string,
  dstCurrency: string,
): Promise<Record<string, NobitexStatRow>> {
  const url = `${NOBITEX_STATS_URL}?srcCurrency=${encodeURIComponent(srcCurrency)}&dstCurrency=${encodeURIComponent(dstCurrency)}`;
  const res = await fetch(url, {
    next: { revalidate: 15 },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Nobitex HTTP ${res.status}`);
  }
  const data = (await res.json()) as NobitexStatsResponse;
  if (data.status !== "ok" || !data.stats) {
    throw new Error("Nobitex response invalid");
  }
  return data.stats;
}

function rowFromStat(
  cfg: (typeof MARKET_CONFIG)[number],
  irt: NobitexStatRow | undefined,
  usdt: NobitexStatRow | undefined,
): LiveMarketRow {
  const latestIrt = parseNum(irt?.latest);
  const latestUsdt =
    cfg.symbol === "USDT" ? 1 : parseNum(usdt?.latest);

  const dayHigh = parseNum(irt?.dayHigh);
  const dayLow = parseNum(irt?.dayLow);
  const volumeDst = parseNum(irt?.volumeDst);

  return {
    symbol: cfg.symbol,
    pairIrt: cfg.irtKey,
    nameFa: cfg.nameFa,
    nameEn: cfg.nameEn,
    priceIrt: latestIrt != null ? rialToToman(latestIrt) : null,
    priceUsdt: latestUsdt,
    change24h: parseNum(irt?.dayChange),
    high24h: dayHigh != null ? rialToToman(dayHigh) : null,
    low24h: dayLow != null ? rialToToman(dayLow) : null,
    volumeIrt: volumeDst != null ? rialToToman(volumeDst) : null,
    closed: irt?.isClosed === true,
  };
}

export async function fetchLiveMarkets(): Promise<{
  markets: LiveMarketRow[];
  updatedAt: string;
  source: "nobitex";
}> {
  const [irtStats, usdtStats] = await Promise.all([
    fetchStats("btc,usdt,trx", "rls"),
    fetchStats("btc,trx", "usdt").catch(() => ({} as Record<string, NobitexStatRow>)),
  ]);

  const markets = MARKET_CONFIG.map((cfg) =>
    rowFromStat(cfg, irtStats[cfg.irtKey], cfg.usdtKey ? usdtStats[cfg.usdtKey] : undefined),
  );

  return {
    markets,
    updatedAt: new Date().toISOString(),
    source: "nobitex",
  };
}

/** آخرین قیمت BTC/USDT از سرور تحلیل (اختیاری) */
export async function fetchBtcUsdtFromAnalysis(
  baseUrl: string,
): Promise<number | null> {
  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/analysis`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      last?: { close?: number };
      candles?: { c?: number[] };
    };
    if (data.last?.close != null && Number.isFinite(data.last.close)) {
      return data.last.close;
    }
    const candles = data.candles;
    if (candles?.c?.length) {
      const last = candles.c[candles.c.length - 1];
      return Number.isFinite(last) ? last : null;
    }
    return null;
  } catch {
    return null;
  }
}
