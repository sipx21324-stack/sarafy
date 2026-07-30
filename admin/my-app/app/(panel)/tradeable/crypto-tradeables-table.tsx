"use client";

import {
  fetchTradableInstruments,
  updateTradableInstrument,
  type TradableInstrument,
} from "@/lib/api";
import { cardClass, inputClass } from "../../components/auth-ui";
import { encodeSymbolSlug } from "@/lib/symbol-slug";
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type UniverseRow = {
  symbol: string;
  base: string;
  quote: string;
  category: string;
  price: number | null;
  change24h: number | null;
  volume24hQuote: number | null;
  bid: number | null;
  ask: number | null;
  sources: string[];
  inLiveFeed: boolean;
};

type UniversePayload = {
  total: number;
  page: number;
  limit: number;
  categories: Record<string, number>;
  rows: UniverseRow[];
  online: boolean;
  updatedAt: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  stable_quote: "USDT",
  btc_quote: "BTC",
  eth_quote: "ETH",
  fiat_quote: "Fiat",
  other_quote: "Other",
};

const PAGE_SIZE = 50;

function formatPrice(n: number | null): string {
  if (n == null) return "—";
  if (n >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (n >= 1) return n.toLocaleString("en-US", { maximumFractionDigits: 4 });
  if (n >= 0.0001) return n.toLocaleString("en-US", { maximumFractionDigits: 6 });
  return n.toExponential(4);
}

function formatVol(n: number | null): string {
  if (n == null) return "—";
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toFixed(0);
}

function LivePrice({
  value,
  flash,
}: {
  value: number | null;
  flash: "up" | "down" | null;
}) {
  return (
    <span
      className={`font-mono text-sm font-semibold tabular-nums transition-colors duration-300 ${
        flash === "up"
          ? "text-emerald-500"
          : flash === "down"
            ? "text-red-500"
            : "text-foreground"
      }`}
      dir="ltr"
    >
      {formatPrice(value)}
    </span>
  );
}

export function CryptoTradeablesTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [data, setData] = useState<UniversePayload | null>(null);
  const [dbMap, setDbMap] = useState<Map<string, TradableInstrument>>(new Map());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const prevPrices = useRef<Map<string, number>>(new Map());
  const [flashMap, setFlashMap] = useState<Map<string, "up" | "down">>(new Map());

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    void fetchTradableInstruments({ assetClass: "CRYPTO" })
      .then((rows) => {
        setDbMap(new Map(rows.map((r) => [r.symbol, r])));
      })
      .catch(() => setDbMap(new Map()));
  }, []);

  const loadUniverse = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      setError(null);
      try {
        const sp = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });
        if (debouncedSearch) sp.set("q", debouncedSearch);
        if (category !== "all") sp.set("category", category);

        const res = await fetch(`/api/tradeables/universe?${sp}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          const err = (await res.json()) as { message?: string };
          throw new Error(err.message ?? `HTTP ${res.status}`);
        }
        const payload = (await res.json()) as UniversePayload;

        const nextFlash = new Map<string, "up" | "down">();
        for (const row of payload.rows) {
          if (row.price == null) continue;
          const prev = prevPrices.current.get(row.symbol);
          if (prev != null && prev !== row.price) {
            nextFlash.set(row.symbol, row.price > prev ? "up" : "down");
          }
          prevPrices.current.set(row.symbol, row.price);
        }
        setFlashMap(nextFlash);
        if (nextFlash.size > 0) {
          setTimeout(() => setFlashMap(new Map()), 600);
        }

        setData(payload);
      } catch (e) {
        setError(e instanceof Error ? e.message : "خطا");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, debouncedSearch, category],
  );

  useEffect(() => {
    void loadUniverse();
  }, [loadUniverse]);

  useEffect(() => {
    const id = setInterval(() => void loadUniverse(true), 10_000);
    return () => clearInterval(id);
  }, [loadUniverse]);

  async function toggleDb(
    symbol: string,
    key: "spotLive" | "spotPaper" | "priceFeed" | "isHot",
  ) {
    const inst = dbMap.get(symbol);
    if (!inst) return;
    setSavingId(inst.id);
    try {
      const next = !inst[key];
      await updateTradableInstrument(inst.id, { [key]: next });
      setDbMap((prev) => {
        const m = new Map(prev);
        m.set(symbol, { ...inst, [key]: next });
        return m;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در ذخیره");
    } finally {
      setSavingId(null);
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  const categoryOptions = useMemo(() => {
    if (!data?.categories) return [];
    return Object.entries(data.categories)
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        key,
        label: CATEGORY_LABELS[key] ?? key,
        count,
      }));
  }, [data?.categories]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو نماد — BTC, ETH, SOL…"
            className={`${inputClass} ps-9`}
            dir="ltr"
          />
        </div>
        <button
          type="button"
          onClick={() => void loadUniverse(true)}
          disabled={refreshing}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm hover:bg-hover disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          بروزرسانی
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setCategory("all");
            setPage(1);
          }}
          className={`rounded-full px-3 py-1.5 text-xs transition ${
            category === "all"
              ? "bg-foreground text-background"
              : "border border-border text-muted-foreground hover:bg-hover"
          }`}
        >
          همه ({data?.total.toLocaleString("fa-IR") ?? "…"})
        </button>
        {categoryOptions.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => {
              setCategory(c.key);
              setPage(1);
            }}
            className={`rounded-full px-3 py-1.5 text-xs transition ${
              category === c.key
                ? "bg-foreground text-background"
                : "border border-border text-muted-foreground hover:bg-hover"
            }`}
          >
            {c.label} ({c.count.toLocaleString("fa-IR")})
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className={`${cardClass} overflow-hidden p-0`}>
        <div className="max-h-[calc(100vh-280px)] overflow-auto">
          <table className="w-full min-w-[960px] text-sm">
            <thead className="sticky top-0 z-10 bg-popover shadow-sm">
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="px-4 py-3 text-start font-medium">#</th>
                <th className="px-4 py-3 text-start font-medium">نماد</th>
                <th className="px-4 py-3 text-end font-medium">قیمت (USDT)</th>
                <th className="px-4 py-3 text-end font-medium">۲۴h</th>
                <th className="px-4 py-3 text-end font-medium">حجم ۲۴h</th>
                <th className="px-4 py-3 text-center font-medium">فید</th>
                <th className="px-4 py-3 text-center font-medium">Spot</th>
                <th className="px-4 py-3 text-center font-medium">DB</th>
              </tr>
            </thead>
            <tbody>
              {loading && !data && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground">
                    در حال بارگذاری از Zero Market…
                  </td>
                </tr>
              )}
              {data?.rows.map((row, idx) => {
                const db = dbMap.get(row.symbol);
                const rank = (page - 1) * PAGE_SIZE + idx + 1;
                return (
                  <tr
                    key={row.symbol}
                    className="border-b border-border/60 transition hover:bg-hover/50"
                  >
                    <td className="px-4 py-2.5 tabular-nums text-muted-foreground">
                      {rank}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted-foreground/10 text-[10px] font-bold">
                          {row.base.slice(0, 2)}
                        </span>
                        <div dir="ltr">
                          <Link
                            href={`/tradeable/${encodeSymbolSlug(row.symbol)}`}
                            className="font-semibold text-foreground hover:text-amber-600 hover:underline"
                          >
                            {row.symbol}
                          </Link>
                          <p className="text-[10px] text-muted-foreground">
                            {CATEGORY_LABELS[row.category] ?? row.category}
                            {row.sources.length > 0 && ` · ${row.sources.join("+")}`}
                          </p>
                        </div>
                        {row.inLiveFeed && (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                            LIVE
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-end">
                      <LivePrice
                        value={row.price}
                        flash={flashMap.get(row.symbol) ?? null}
                      />
                    </td>
                    <td className="px-4 py-2.5 text-end" dir="ltr">
                      {row.change24h == null ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium tabular-nums ${
                            row.change24h >= 0
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-red-500/15 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {row.change24h >= 0 ? "+" : ""}
                          {row.change24h.toFixed(2)}%
                        </span>
                      )}
                    </td>
                    <td
                      className="px-4 py-2.5 text-end font-mono text-xs tabular-nums text-muted-foreground"
                      dir="ltr"
                    >
                      ${formatVol(row.volume24hQuote)}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {db ? (
                        <button
                          type="button"
                          disabled={savingId === db.id}
                          onClick={() => void toggleDb(row.symbol, "priceFeed")}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition disabled:opacity-50 ${
                            db.priceFeed
                              ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400"
                              : "bg-muted-foreground/10 text-muted-foreground"
                          }`}
                        >
                          {db.priceFeed ? "فعال" : "خاموش"}
                        </button>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">API</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {db ? (
                        <button
                          type="button"
                          disabled={savingId === db.id}
                          onClick={() => void toggleDb(row.symbol, "spotLive")}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition disabled:opacity-50 ${
                            db.spotLive
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                              : "bg-muted-foreground/10 text-muted-foreground"
                          }`}
                        >
                          {db.spotLive ? "زنده" : "—"}
                        </button>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {db ? (
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-400">
                          ثبت
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
          <p className="text-xs text-muted-foreground">
            {data && (
              <>
                {(data.total).toLocaleString("fa-IR")} جفت · صفحه {page} از{" "}
                {totalPages.toLocaleString("fa-IR")}
                {data.updatedAt && (
                  <>
                    {" "}
                    ·{" "}
                    {new Date(data.updatedAt).toLocaleTimeString("fa-IR", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </>
                )}
              </>
            )}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="min-w-[4rem] text-center text-xs tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {data?.online ? (
          <Wifi className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <WifiOff className="h-3.5 w-3.5 text-red-500" />
        )}
        Zero Market · MEXC/LBank · بروزرسانی خودکار هر ۱۰ ثانیه · Toggle فقط برای نمادهای
        ثبت‌شده در DB
      </p>
    </div>
  );
}
