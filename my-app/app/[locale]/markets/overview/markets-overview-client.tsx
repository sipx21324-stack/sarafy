"use client";

import { Link } from "@/i18n/routing";
import { AssetIcon } from "@/app/[locale]/markets/components/asset-icon";
import {
  fetchMarketsOverview,
  type MarketsInstrument,
  type MarketsOverview,
  type TradableAssetClass,
} from "@/lib/api";
import { encodeSymbolSlug } from "@/lib/symbol-slug";
import { ArrowDownRight, ArrowUpRight, ChevronRight, RefreshCw, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";

type PriceMap = Record<string, { price: number | null; change24h: number | null }>;

const ASSET_TABS: TradableAssetClass[] = [
  "CRYPTO",
  "FOREX",
  "COMMODITY",
  "STOCK_US",
  "STOCK_IR",
];

function ChangeText({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">—</span>;
  const up = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 tabular-nums ${
        up ? "text-emerald-500" : "text-red-500"
      }`}
      dir="ltr"
    >
      {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
      {up ? "+" : ""}
      {value.toFixed(2)}%
    </span>
  );
}

function WidgetCard({
  title,
  items,
  prices,
  locale,
}: {
  title: string;
  items: MarketsInstrument[];
  prices: PriceMap;
  locale: string;
}) {
  const isFa = locale === "fa";
  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </div>
      <ul className="space-y-2.5">
        {items.slice(0, 3).map((item) => {
          const p = prices[item.symbol];
          return (
            <li key={item.id} className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground" dir="ltr">
                  {item.baseAsset}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {isFa ? item.nameFa : item.nameEn}
                </p>
              </div>
              <div className="text-end">
                <p className="text-sm tabular-nums text-foreground" dir="ltr">
                  {p?.price != null ? `$${p.price.toLocaleString("en-US", { maximumFractionDigits: 4 })}` : "—"}
                </p>
                <ChangeText value={p?.change24h ?? null} />
              </div>
            </li>
          );
        })}
        {items.length === 0 && (
          <li className="text-xs text-muted-foreground">—</li>
        )}
      </ul>
    </div>
  );
}

export function MarketsOverviewClient() {
  const locale = useLocale();
  const t = useTranslations("marketsOverview");
  const isFa = locale === "fa";

  const [assetClass, setAssetClass] = useState<TradableAssetClass>("CRYPTO");
  const [category, setCategory] = useState("all");
  const [overview, setOverview] = useState<MarketsOverview | null>(null);
  const [prices, setPrices] = useState<PriceMap>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadPrices = useCallback(async () => {
    try {
      const res = await fetch("/api/markets/zero-market", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        markets?: { symbol: string; priceUsdt: number | null; change24h: number | null }[];
      };
      const map: PriceMap = {};
      for (const m of data.markets ?? []) {
        map[m.symbol] = { price: m.priceUsdt, change24h: m.change24h };
      }
      setPrices(map);
    } catch {
      /* optional feed */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data] = await Promise.all([
        fetchMarketsOverview({ assetClass, category: category === "all" ? undefined : category }),
        loadPrices(),
      ]);
      setOverview(data);
    } catch {
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }, [assetClass, category, loadPrices]);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 20_000);
    return () => clearInterval(id);
  }, [load]);

  const categories = useMemo(() => {
    const ac = overview?.taxonomy.assetClasses.find((a) => a.code === assetClass);
    return ac?.categories ?? [];
  }, [overview, assetClass]);

  const filtered = useMemo(() => {
    if (!overview) return [];
    const q = search.trim().toLowerCase();
    if (!q) return overview.instruments;
    return overview.instruments.filter(
      (i) =>
        i.symbol.toLowerCase().includes(q) ||
        i.nameEn.toLowerCase().includes(q) ||
        i.nameFa.includes(q),
    );
  }, [overview, search]);

  const topGainer = useMemo(() => {
    return [...filtered]
      .map((i) => ({ i, ch: prices[i.symbol]?.change24h ?? -999 }))
      .sort((a, b) => b.ch - a.ch)
      .slice(0, 3)
      .map((x) => x.i);
  }, [filtered, prices]);

  const topVolume = useMemo(() => filtered.slice(0, 3), [filtered]);

  const assetLabel = (code: TradableAssetClass) => {
    const ac = overview?.taxonomy.assetClasses.find((a) => a.code === code);
    return isFa ? ac?.nameFa : ac?.nameEn;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-border-subtle px-3 py-2 text-sm text-muted-foreground transition hover:bg-hover disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {t("refresh")}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <WidgetCard title={t("hot")} items={overview?.widgets.hot ?? []} prices={prices} locale={locale} />
        <WidgetCard title={t("new")} items={overview?.widgets.new ?? []} prices={prices} locale={locale} />
        <WidgetCard title={t("topGainer")} items={topGainer} prices={prices} locale={locale} />
        <WidgetCard title={t("topVolume")} items={topVolume} prices={prices} locale={locale} />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-1">
        {ASSET_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setAssetClass(tab);
              setCategory("all");
            }}
            className={`border-b-2 px-3 py-2 text-sm transition ${
              assetClass === tab
                ? "border-amber-500 font-semibold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {assetLabel(tab) ?? tab}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`rounded-full px-3 py-1.5 text-xs transition ${
              category === cat.slug
                ? "bg-hover font-medium text-foreground"
                : "text-muted-foreground hover:bg-hover/60"
            }`}
          >
            {isFa ? cat.nameFa : cat.nameEn}
          </button>
        ))}
        <div className="ms-auto flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-1.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search")}
            className="w-36 bg-transparent text-sm outline-none sm:w-48"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
        <div className="border-b border-border-subtle px-4 py-3 sm:px-5">
          <h2 className="font-semibold text-foreground">{t("tableTitle")}</h2>
          <p className="text-xs text-muted-foreground">{t("tableSubtitle")}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs text-muted-foreground">
                <th className="px-4 py-3 text-start font-medium sm:px-5">#</th>
                <th className="px-4 py-3 text-start font-medium sm:px-5">{t("colName")}</th>
                <th className="px-4 py-3 text-start font-medium sm:px-5">{t("colPrice")}</th>
                <th className="px-4 py-3 text-start font-medium sm:px-5">{t("colChange")}</th>
                <th className="px-4 py-3 text-start font-medium sm:px-5">{t("colCategory")}</th>
                <th className="px-4 py-3 text-start font-medium sm:px-5">{t("colTrade")}</th>
              </tr>
            </thead>
            <tbody>
              {loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                    {t("loading")}
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                    {t("empty")}
                  </td>
                </tr>
              )}
              {filtered.map((row, idx) => {
                const p = prices[row.symbol];
                const canSpot = row.spotLive || row.spotPaper;
                return (
                  <tr
                    key={row.id}
                    className="border-b border-border-subtle last:border-0 transition hover:bg-hover/40"
                  >
                    <td className="px-4 py-3.5 tabular-nums text-muted-foreground sm:px-5">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3.5 sm:px-5">
                      <Link
                        href={`/markets/${encodeSymbolSlug(row.symbol)}`}
                        className="flex items-center gap-3 hover:opacity-90"
                      >
                        <AssetIcon baseAsset={row.baseAsset} size={32} />
                        <div>
                          <p className="font-medium text-foreground" dir="ltr">
                            {row.symbol}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {isFa ? row.nameFa : row.nameEn}
                          </p>
                        </div>
                        {row.isHot && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-400">
                            Hot
                          </span>
                        )}
                        {row.isNew && (
                          <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] text-cyan-600 dark:text-cyan-400">
                            New
                          </span>
                        )}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-foreground sm:px-5" dir="ltr">
                      {p?.price != null
                        ? `$${p.price.toLocaleString("en-US", { maximumFractionDigits: 6 })}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 sm:px-5">
                      <ChangeText value={p?.change24h ?? null} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground sm:px-5">
                      {isFa ? row.category?.nameFa : row.category?.nameEn}
                    </td>
                    <td className="px-4 py-3.5 sm:px-5">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/markets/${encodeSymbolSlug(row.symbol)}`}
                          className="rounded-full border border-border-subtle px-3 py-1 text-xs font-medium text-foreground hover:bg-hover"
                        >
                          {t("detail")}
                        </Link>
                        {canSpot && row.assetClass === "CRYPTO" ? (
                          <Link
                            href="/spot"
                            className="rounded-full bg-gradient-to-l from-amber-500 to-amber-600 px-3 py-1 text-xs font-semibold text-accent-on"
                          >
                            {t("trade")}
                          </Link>
                        ) : (
                          <span className="text-xs text-muted-foreground">{t("comingSoon")}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
