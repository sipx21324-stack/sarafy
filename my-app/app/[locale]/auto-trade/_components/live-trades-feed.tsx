"use client";

import { useEffect, useState } from "react";

type Trade = {
  id: string;
  side: "buy" | "sell";
  pair: string;
  price: number;
  qty: number;
  time: string;
};

const seed: Trade[] = [
  { id: "T-1042", side: "buy", pair: "BTC/USDT", price: 68310, qty: 0.012, time: "۱۰:۴۱:۰۲" },
  { id: "T-1041", side: "sell", pair: "ETH/USDT", price: 3421, qty: 0.5, time: "۱۰:۴۰:۵۸" },
  { id: "T-1040", side: "buy", pair: "BTC/USDT", price: 68295, qty: 0.008, time: "۱۰:۴۰:۴۴" },
];

export function LiveTradesFeed() {
  const [trades, setTrades] = useState(seed);

  useEffect(() => {
    const id = setInterval(() => {
      const side = Math.random() > 0.5 ? "buy" : "sell";
      const pair = Math.random() > 0.6 ? "BTC/USDT" : "ETH/USDT";
      const price = pair.startsWith("BTC") ? 68000 + Math.random() * 800 : 3400 + Math.random() * 80;
      const t: Trade = {
        id: `T-${1043 + Math.floor(Math.random() * 100)}`,
        side,
        pair,
        price,
        qty: +(Math.random() * 0.05 + 0.001).toFixed(4),
        time: new Date().toLocaleTimeString("fa-IR"),
      };
      setTrades((prev) => [t, ...prev].slice(0, 12));
    }, 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <ul className="max-h-[320px] space-y-2 overflow-y-auto">
      {trades.map((t) => (
        <li
          key={`${t.id}-${t.time}`}
          className="flex items-center justify-between rounded-xl border border-white/5 bg-zinc-950/80 px-4 py-3 text-sm"
        >
          <div className="flex items-center gap-3">
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${
                t.side === "buy"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-rose-500/20 text-rose-400"
              }`}
            >
              {t.side === "buy" ? "خرید" : "فروش"}
            </span>
            <span className="text-zinc-300" dir="ltr">
              {t.pair}
            </span>
          </div>
          <div className="text-left" dir="ltr">
            <p className="tabular-nums text-white">
              {t.price.toFixed(t.pair.startsWith("BTC") ? 1 : 2)}
            </p>
            <p className="text-xs text-zinc-500">
              {t.qty} · {t.time}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
