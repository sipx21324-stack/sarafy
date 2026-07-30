"use client";

import type { MarketTicker } from "@/lib/market-public";
import { useTranslations } from "next-intl";

function fmt(n: number | null, digits = 2) {
  if (n == null || !Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

function fmtCompact(n: number | null) {
  if (n == null || !Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(n);
}

export function MarketTickerBar({
  symbol,
  ticker,
}: {
  symbol: string;
  ticker: MarketTicker | null;
}) {
  const t = useTranslations("spot");
  const price = ticker?.price;
  const change = ticker?.change24h;
  const up = change != null && change >= 0;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border bg-surface-elevated px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold text-white">{symbol}</span>
        <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] text-cyan-400">
          Spot
        </span>
      </div>

      <div dir="ltr">
        <p
          className={`text-2xl font-bold tabular-nums ${up ? "text-emerald-400" : "text-red-400"}`}
        >
          {price != null ? fmt(price, price >= 1000 ? 1 : 2) : "—"}
        </p>
        {change != null && (
          <p
            className={`text-xs tabular-nums ${up ? "text-emerald-400/80" : "text-red-400/80"}`}
          >
            {up ? "+" : ""}
            {change.toFixed(2)}%
          </p>
        )}
      </div>

      <div className="hidden gap-6 sm:flex" dir="ltr">
        <Stat label={t("tickerBid")} value={fmt(ticker?.bid, 2)} />
        <Stat label={t("tickerAsk")} value={fmt(ticker?.ask, 2)} />
        <Stat
          label={t("tickerVol24h")}
          value={
            ticker?.volume24hQuote != null
              ? `$${fmtCompact(ticker.volume24hQuote)}`
              : "—"
          }
        />
      </div>

      <span className="ms-auto text-[10px] text-muted-foreground/70">Zero Market</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="text-sm font-medium tabular-nums text-foreground">{value}</p>
    </div>
  );
}
