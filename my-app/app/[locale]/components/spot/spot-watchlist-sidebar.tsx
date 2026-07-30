"use client";

import type { ZeroMarketMajorRow } from "@/lib/zero-market-majors";
import {
  AVAILABLE_SYMBOLS,
  addToWatchlist,
  readWatchlist,
  removeFromWatchlist,
} from "@/lib/spot-watchlist";
import { List, Plus, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";

function formatPrice(value: number | null, locale: string) {
  if (value == null) return "—";
  const digits =
    value >= 1000 ? 2 : value >= 1 ? 4 : value >= 0.01 ? 5 : 8;
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: digits,
  }).format(value);
}

export function SpotWatchlistSidebar({
  markets,
  activeSymbol,
  onSelect,
  className = "",
}: {
  markets: ZeroMarketMajorRow[];
  activeSymbol: string;
  onSelect: (symbol: string) => void;
  className?: string;
}) {
  const t = useTranslations("spot.watchlist");
  const locale = useLocale();
  const [symbols, setSymbols] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSymbols(readWatchlist());
    setReady(true);
  }, []);

  const marketMap = useMemo(
    () => new Map(markets.map((m) => [m.symbol, m])),
    [markets],
  );

  const addable = AVAILABLE_SYMBOLS.filter((s) => !symbols.includes(s));

  const handleAdd = useCallback(
    (symbol: string) => {
      const next = addToWatchlist(symbol, symbols);
      setSymbols(next);
      onSelect(symbol);
    },
    [symbols, onSelect],
  );

  const handleRemove = useCallback(
    (symbol: string) => {
      const next = removeFromWatchlist(symbol, symbols);
      setSymbols(next);
      if (activeSymbol === symbol && next.length > 0) {
        onSelect(next[0]!);
      }
    },
    [symbols, activeSymbol, onSelect],
  );

  return (
    <aside
      className={`flex shrink-0 flex-col overflow-hidden border-border bg-popover ${className}`}
      aria-label={t("title")}
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <List className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden />
        <p className="text-xs font-semibold text-foreground">{t("title")}</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {!ready ? (
          <p className="px-1 text-[10px] text-muted-foreground">{t("loading")}</p>
        ) : symbols.length === 0 ? (
          <p className="px-1 text-[10px] text-muted-foreground">{t("empty")}</p>
        ) : (
          <ul className="space-y-1">
            {symbols.map((symbol) => {
              const row = marketMap.get(symbol as ZeroMarketMajorRow["symbol"]);
              const base = symbol.split("/")[0] ?? symbol;
              const change = row?.change24h;
              const active = symbol === activeSymbol;

              return (
                <li key={symbol}>
                  <div
                    className={`group flex items-center gap-1 rounded-lg border transition ${
                      active
                        ? "border-cyan-500/40 bg-cyan-500/10"
                        : "border-transparent bg-hover hover:border-border"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(symbol)}
                      className="min-w-0 flex-1 px-2.5 py-2 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground" dir="ltr">
                          {base}
                          <span className="text-muted-foreground">/USDT</span>
                        </span>
                        {change != null && (
                          <span
                            className={`text-[10px] font-medium tabular-nums ${
                              change >= 0
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                            dir="ltr"
                          >
                            {change >= 0 ? "+" : ""}
                            {change.toFixed(2)}%
                          </span>
                        )}
                      </div>
                      <p
                        className="mt-0.5 text-[10px] tabular-nums text-muted-foreground"
                        dir="ltr"
                      >
                        {formatPrice(row?.priceUsdt ?? null, locale)}
                      </p>
                      {row && (
                        <p className="mt-0.5 truncate text-[9px] text-muted-foreground">
                          {locale === "fa" ? row.nameFa : row.nameEn}
                        </p>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(symbol)}
                      className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 transition hover:bg-hover hover:text-foreground group-hover:opacity-100"
                      aria-label={t("remove")}
                    >
                      <X className="h-3 w-3" aria-hidden />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {addable.length > 0 && (
        <div className="border-t border-border p-2">
          <p className="mb-1.5 text-[10px] text-muted-foreground">{t("addSymbol")}</p>
          <div className="flex flex-wrap gap-1">
            {addable.map((symbol) => {
              const base = symbol.split("/")[0] ?? symbol;
              return (
                <button
                  key={symbol}
                  type="button"
                  onClick={() => handleAdd(symbol)}
                  className="inline-flex items-center gap-0.5 rounded-md border border-border px-2 py-1 text-[10px] text-muted-foreground transition hover:border-cyan-500/30 hover:text-cyan-600 dark:hover:text-cyan-300"
                  dir="ltr"
                >
                  <Plus className="h-3 w-3" aria-hidden />
                  {base}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
