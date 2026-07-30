"use client";

import { useEffect, useState } from "react";

const initialBars = [
  42, 38, 45, 52, 48, 55, 50, 58, 54, 62, 58, 65, 60, 68, 72, 70, 75, 78,
  74, 80, 76, 82, 85, 83, 88, 90, 87, 92, 95, 91,
];

export function MockChart({ pair = "BTC/USDT" }: { pair?: string }) {
  const [bars, setBars] = useState(initialBars);
  const [price, setPrice] = useState(68420.5);

  useEffect(() => {
    const id = setInterval(() => {
      setBars((prev) => {
        const last = prev[prev.length - 1] ?? 50;
        const next = Math.max(20, Math.min(95, last + (Math.random() - 0.48) * 8));
        return [...prev.slice(1), next];
      });
      setPrice((p) => p + (Math.random() - 0.49) * 120);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  const max = Math.max(...bars, 1);

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs text-zinc-500">{pair}</p>
          <p className="text-2xl font-bold tabular-nums text-white" dir="ltr">
            ${price.toLocaleString("en-US", { maximumFractionDigits: 1 })}
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          LIVE
        </span>
      </div>
      <div className="flex h-48 items-end gap-0.5 sm:h-56">
        {bars.map((h, i) => (
          <div
            key={`${i}-${h}`}
            className="min-w-0 flex-1 rounded-t-sm bg-gradient-to-t from-amber-600/80 to-amber-400/40 transition-all duration-500"
            style={{ height: `${(h / max) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}
