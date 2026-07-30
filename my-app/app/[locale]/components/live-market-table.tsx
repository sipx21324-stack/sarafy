"use client";

import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

type LiveMarketRow = {
  symbol: string;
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

type Payload = {
  markets: LiveMarketRow[];
  updatedAt: string;
  source: string;
};

const REFRESH_MS = 12_000;

function useFormatters(locale: string) {
  const num = useCallback(
    (n: number, opts?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale, opts).format(n),
    [locale],
  );

  const formatUsdt = useCallback(
    (value: number | null, base: string) => {
      if (value == null) return "—";
      const digits =
        value >= 1000 ? 2 : value >= 1 ? 4 : value >= 0.01 ? 5 : 8;
      return `$${num(value, { minimumFractionDigits: 2, maximumFractionDigits: digits })}`;
    },
    [num],
  );

  const formatCompact = useCallback(
    (n: number | null) => {
      if (n == null) return "—";
      return num(n, { notation: "compact", maximumFractionDigits: 2 });
    },
    [num],
  );

  const formatTime = useCallback(
    (iso: string) => {
      try {
        return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : locale, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(new Date(iso));
      } catch {
        return "";
      }
    },
    [locale],
  );

  return { formatUsdt, formatCompact, formatTime };
}

function ChangeBadge({ change }: { change: number | null }) {
  if (change == null) {
    return <span className="text-zinc-500">—</span>;
  }
  const up = change >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${
        up
          ? "bg-emerald-500/15 text-emerald-400"
          : "bg-red-500/15 text-red-400"
      }`}
      dir="ltr"
    >
      {up ? (
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
      ) : (
        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />
      )}
      {up ? "+" : ""}
      {change.toFixed(2)}%
    </span>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 7 }).map((_, i) => (
        <tr key={i} className="border-b border-white/5">
          <td colSpan={7} className="px-4 py-5 sm:px-6">
            <div className="h-10 animate-pulse rounded-lg bg-white/5" />
          </td>
        </tr>
      ))}
    </>
  );
}

export function LiveMarketTable() {
  const t = useTranslations("home.liveMarkets");
  const locale = useLocale();
  const { formatUsdt, formatCompact, formatTime } = useFormatters(locale);

  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/markets/zero-market", { cache: "no-store" });
      const json = (await res.json()) as Payload & { error?: string };
      if (!res.ok) throw new Error(json.error ?? t("errorLoad"));
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorLoad"));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(true), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const displayName = (row: LiveMarketRow) =>
    locale === "fa" ? row.nameFa : row.nameEn;

  const sourceLabel =
    data?.markets?.[0]?.sources?.length
      ? `Zero Market · ${data.markets[0].sources.join("+")}`
      : t("source");

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-900/80 to-zinc-950/90 shadow-[0_0_60px_-12px_rgba(6,182,212,0.15)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
            <TrendingUp className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {t("title")}
            </h2>
            <p className="text-xs text-zinc-500">{t("subtitle")}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            {t("live")}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-zinc-400" dir="ltr">
            {sourceLabel}
          </span>
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-[11px] text-zinc-400 transition hover:border-cyan-500/40 hover:text-cyan-300 disabled:opacity-50"
            aria-label={t("refresh")}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden
            />
            {data?.updatedAt ? formatTime(data.updatedAt) : "—"}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300 sm:px-6">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-lg border border-red-500/30 px-3 py-1 text-xs hover:bg-red-500/10"
          >
            {t("retry")}
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-white/5 text-start text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              <th className="px-4 py-3 sm:px-6">#</th>
              <th className="px-4 py-3">{t("colPair")}</th>
              <th className="px-4 py-3">{t("colPriceUsdt")}</th>
              <th className="px-4 py-3">{t("colChange")}</th>
              <th className="hidden px-4 py-3 md:table-cell">{t("colBidAsk")}</th>
              <th className="hidden px-4 py-3 lg:table-cell">{t("colVolume")}</th>
              <th className="px-4 py-3 sm:px-6">{t("colAction")}</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <SkeletonRows />
            ) : (
              (data?.markets ?? []).map((row, index) => (
                <tr
                  key={row.symbol}
                  className="group border-b border-white/5 transition hover:bg-cyan-500/[0.04]"
                >
                  <td className="px-4 py-4 text-zinc-600 sm:px-6">
                    {index + 1}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${row.gradient} text-xs font-bold text-[#06080d] shadow-lg`}
                      >
                        {row.base.slice(0, 3)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-white">
                          {displayName(row)}
                        </p>
                        <p className="text-xs text-zinc-500" dir="ltr">
                          {row.symbol}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p
                      className={`font-semibold tabular-nums ${row.accent}`}
                      dir="ltr"
                    >
                      {formatUsdt(row.priceUsdt, row.base)}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <ChangeBadge change={row.change24h} />
                  </td>
                  <td className="hidden px-4 py-4 md:table-cell">
                    <div className="text-xs tabular-nums text-zinc-400" dir="ltr">
                      <span className="text-emerald-400/90">
                        B {formatUsdt(row.bid, row.base)}
                      </span>
                      <span className="mx-1 text-zinc-700">/</span>
                      <span className="text-red-400/90">
                        A {formatUsdt(row.ask, row.base)}
                      </span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-4 text-zinc-400 lg:table-cell">
                    <span className="tabular-nums" dir="ltr">
                      {row.volume24hQuote != null
                        ? `$${formatCompact(row.volume24hQuote)}`
                        : "—"}
                    </span>
                  </td>
                  <td className="px-4 py-4 sm:px-6">
                    <Link
                      href="/spot"
                      className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-l from-cyan-500/90 to-cyan-600 px-3 py-2 text-xs font-semibold text-[#06080d] opacity-90 transition group-hover:opacity-100 hover:from-cyan-400"
                    >
                      {t("trade")}
                      <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 bg-black/20 px-4 py-3 text-[11px] text-zinc-600 sm:px-6">
        <span>{t("footnote")}</span>
        <Link
          href="/spot"
          className="inline-flex items-center gap-1 text-cyan-500/80 transition hover:text-cyan-400"
        >
          {t("viewAll")}
          <ChevronRight className="h-3 w-3 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
