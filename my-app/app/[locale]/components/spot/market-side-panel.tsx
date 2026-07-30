"use client";

import type { OrderBookSnapshot, RecentTrade } from "@/lib/market-public";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

type Tab = "book" | "trades";

function fmtPrice(n: number) {
  const d = n >= 1000 ? 1 : n >= 1 ? 2 : 6;
  return n.toFixed(d);
}

function fmtQty(n: number) {
  if (n >= 1) return n.toFixed(4);
  return n.toFixed(6);
}

function fmtTime(ms: number) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(ms));
}

type BookRow = {
  price: number;
  qty: number;
  total: number;
  pct: number;
};

function buildRows(
  levels: { price: number; qty: number }[],
  maxTotal: number,
): BookRow[] {
  let cum = 0;
  return levels.map((l) => {
    cum += l.qty;
    return {
      price: l.price,
      qty: l.qty,
      total: cum,
      pct: maxTotal > 0 ? (cum / maxTotal) * 100 : 0,
    };
  });
}

export function MarketSidePanel({
  book,
  trades,
  lastPrice,
  onPriceClick,
}: {
  book: OrderBookSnapshot | null;
  trades: RecentTrade[];
  lastPrice: number | null;
  onPriceClick?: (price: number) => void;
}) {
  const t = useTranslations("spot");
  const [tab, setTab] = useState<Tab>("book");

  const asks = useMemo(() => {
    const raw = [...(book?.asks ?? [])]
      .sort((a, b) => b.price - a.price)
      .slice(0, 14);
    const max = raw.reduce((s, l) => s + l.qty, 0);
    return buildRows(raw, max);
  }, [book?.asks]);

  const bids = useMemo(() => {
    const raw = [...(book?.bids ?? [])]
      .sort((a, b) => b.price - a.price)
      .slice(0, 14);
    const max = raw.reduce((s, l) => s + l.qty, 0);
    return buildRows(raw, max);
  }, [book?.bids]);

  return (
    <div className="flex h-full min-h-0 flex-col border-s border-border bg-surface-elevated">
      <div className="flex border-b border-border text-xs">
        <TabBtn
          active={tab === "book"}
          onClick={() => setTab("book")}
          label={t("orderBookTab")}
        />
        <TabBtn
          active={tab === "trades"}
          onClick={() => setTab("trades")}
          label={t("tradesTab")}
        />
      </div>

      {tab === "book" ? (
        <div className="flex min-h-0 flex-1 flex-col text-[11px]" dir="ltr">
          <div className="grid grid-cols-3 gap-1 px-2 py-1.5 text-[10px] text-muted-foreground">
            <span>{t("colPrice")}</span>
            <span className="text-end">{t("colAmount")} (BTC)</span>
            <span className="text-end">{t("colTotal")}</span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {asks.map((row) => (
              <BookLine
                key={`a-${row.price}`}
                row={row}
                side="ask"
                onClick={() => onPriceClick?.(row.price)}
              />
            ))}

            <div className="sticky bg-[#0a0c12]/95 px-2 py-2 text-center">
              <button
                type="button"
                onClick={() =>
                  lastPrice != null && onPriceClick?.(lastPrice)
                }
                className="text-base font-bold tabular-nums text-emerald-400 hover:underline"
              >
                {lastPrice != null ? fmtPrice(lastPrice) : "—"}
              </button>
            </div>

            {bids.map((row) => (
              <BookLine
                key={`b-${row.price}`}
                row={row}
                side="bid"
                onClick={() => onPriceClick?.(row.price)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto text-[11px]" dir="ltr">
          <div className="grid grid-cols-3 gap-1 px-2 py-1.5 text-[10px] text-muted-foreground">
            <span>{t("colPrice")}</span>
            <span className="text-end">{t("colAmount")}</span>
            <span className="text-end">{t("colTime")}</span>
          </div>
          {trades.length === 0 ? (
            <p className="px-3 py-6 text-center text-muted-foreground">{t("noTrades")}</p>
          ) : (
            trades.map((tr) => (
              <div
                key={tr.id}
                className="relative grid grid-cols-3 gap-1 px-2 py-0.5 tabular-nums hover:bg-hover"
              >
                <span
                  className={
                    tr.side === "buy" ? "text-emerald-400" : "text-red-400"
                  }
                >
                  {fmtPrice(tr.price)}
                </span>
                <span className="text-end text-foreground">{fmtQty(tr.qty)}</span>
                <span className="text-end text-muted-foreground">
                  {fmtTime(tr.time)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 px-3 py-2.5 font-medium transition ${
        active
          ? "border-b-2 border-cyan-400 text-white"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function BookLine({
  row,
  side,
  onClick,
}: {
  row: BookRow;
  side: "ask" | "bid";
  onClick: () => void;
}) {
  const color = side === "ask" ? "bg-red-500/12" : "bg-emerald-500/12";
  const text = side === "ask" ? "text-red-400" : "text-emerald-400";

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative grid w-full grid-cols-3 gap-1 px-2 py-0.5 tabular-nums hover:bg-hover"
    >
      <span
        className={`pointer-events-none absolute inset-y-0 end-0 ${color}`}
        style={{ width: `${Math.min(100, row.pct)}%` }}
      />
      <span className={`relative z-10 ${text}`}>{fmtPrice(row.price)}</span>
      <span className="relative z-10 text-end text-foreground">
        {fmtQty(row.qty)}
      </span>
      <span className="relative z-10 text-end text-muted-foreground">
        {fmtQty(row.total)}
      </span>
    </button>
  );
}
