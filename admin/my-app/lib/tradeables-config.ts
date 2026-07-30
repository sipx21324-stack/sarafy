/** همسان با sarafy/my-app — نمادهای major صرافی */
export const EXCHANGE_SYMBOLS = [
  "BTC/USDT",
  "ETH/USDT",
  "SOL/USDT",
  "BNB/USDT",
  "XRP/USDT",
  "DOGE/USDT",
  "AVAX/USDT",
] as const;

export type ExchangeSymbol = (typeof EXCHANGE_SYMBOLS)[number];

/** Paper spot/futures — sarafy-broker */
export const SPOT_PAPER_TRADABLE = new Set<ExchangeSymbol>([
  "BTC/USDT",
  "ETH/USDT",
  "SOL/USDT",
]);

/** معامله زنده spot — فعلاً فقط BTC */
export const SPOT_LIVE_TRADABLE = new Set<ExchangeSymbol>(["BTC/USDT"]);

const META: Record<
  string,
  { nameFa: string; nameEn: string; category: "major" }
> = {
  BTC: { nameFa: "بیت‌کوین", nameEn: "Bitcoin", category: "major" },
  ETH: { nameFa: "اتریوم", nameEn: "Ethereum", category: "major" },
  SOL: { nameFa: "سولانا", nameEn: "Solana", category: "major" },
  BNB: { nameFa: "بایننس", nameEn: "BNB", category: "major" },
  XRP: { nameFa: "ریپل", nameEn: "XRP", category: "major" },
  DOGE: { nameFa: "دوج‌کوین", nameEn: "Dogecoin", category: "major" },
  AVAX: { nameFa: "آوالانچ", nameEn: "Avalanche", category: "major" },
};

export type TradeableRowConfig = {
  symbol: ExchangeSymbol;
  base: string;
  quote: string;
  nameFa: string;
  nameEn: string;
  category: string;
  spotLive: boolean;
  spotPaper: boolean;
  futuresPaper: boolean;
  priceFeed: boolean;
};

export function getTradeableCatalog(feedSymbols: string[]): TradeableRowConfig[] {
  const feed = new Set(feedSymbols);
  return EXCHANGE_SYMBOLS.map((symbol) => {
    const [base, quote] = symbol.split("/") as [string, string];
    const meta = META[base] ?? {
      nameFa: base,
      nameEn: base,
      category: "major",
    };
    return {
      symbol,
      base,
      quote,
      nameFa: meta.nameFa,
      nameEn: meta.nameEn,
      category: meta.category,
      spotLive: SPOT_LIVE_TRADABLE.has(symbol),
      spotPaper: SPOT_PAPER_TRADABLE.has(symbol),
      futuresPaper: SPOT_PAPER_TRADABLE.has(symbol),
      priceFeed: feed.has(symbol),
    };
  });
}
