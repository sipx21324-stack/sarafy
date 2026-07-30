"use client";

import {
  fetchTradableTaxonomy,
  tradableAssetClassLabel,
  type TradableAssetClass,
  type TradableCategory,
} from "@/lib/api";
import { cardClass } from "../../components/auth-ui";
import { Layers, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function TaxonomyClient() {
  const [data, setData] = useState<
    {
      code: TradableAssetClass;
      nameFa: string;
      nameEn: string;
      categories: TradableCategory[];
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeClass, setActiveClass] = useState<TradableAssetClass>("CRYPTO");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTradableTaxonomy();
      setData(res.assetClasses);
      if (res.assetClasses.length > 0 && !res.assetClasses.find((a) => a.code === activeClass)) {
        setActiveClass(res.assetClasses[0].code);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }, [activeClass]);

  useEffect(() => {
    void load();
  }, [load]);

  const current = data.find((a) => a.code === activeClass);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-foreground">
            <Layers className="h-6 w-6" />
            Taxonomy و دسته‌بندی
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            نوع دارایی (ارز دیجیتال، فارکس، کامودیتی، بورس) و زیردسته‌ها
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm transition hover:bg-hover disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {data.map((ac) => (
          <button
            key={ac.code}
            type="button"
            onClick={() => setActiveClass(ac.code)}
            className={`rounded-full px-4 py-2 text-sm transition ${
              activeClass === ac.code
                ? "bg-foreground font-medium text-background"
                : "border border-border text-muted-foreground hover:bg-hover"
            }`}
          >
            {ac.nameFa}
            <span className="ms-1.5 text-xs opacity-70">
              ({ac.categories.length})
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div className={`${cardClass} overflow-x-auto p-0`}>
          <div className="border-b border-border px-4 py-3">
            <p className="font-medium text-foreground">{current.nameFa}</p>
            <p className="text-xs text-muted-foreground">{current.nameEn}</p>
          </div>
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated text-muted-foreground">
                <th className="px-4 py-3 text-start font-medium">Slug</th>
                <th className="px-4 py-3 text-start font-medium">نام فارسی</th>
                <th className="px-4 py-3 text-start font-medium">نام انگلیسی</th>
                <th className="px-4 py-3 text-start font-medium">ترتیب</th>
                <th className="px-4 py-3 text-start font-medium">نمادها</th>
                <th className="px-4 py-3 text-start font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {loading && current.categories.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    در حال بارگذاری…
                  </td>
                </tr>
              )}
              {current.categories.map((cat) => (
                <tr key={cat.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-mono text-xs" dir="ltr">
                    {cat.slug}
                  </td>
                  <td className="px-4 py-3">{cat.nameFa}</td>
                  <td className="px-4 py-3 text-muted-foreground">{cat.nameEn}</td>
                  <td className="px-4 py-3 tabular-nums">{cat.sortOrder}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {cat.instrumentCount ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] ${
                        cat.active
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "bg-muted-foreground/10 text-muted-foreground"
                      }`}
                    >
                      {cat.active ? "فعال" : "غیرفعال"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(
          ["CRYPTO", "FOREX", "COMMODITY", "STOCK_US", "STOCK_IR"] as TradableAssetClass[]
        ).map((code) => {
          const ac = data.find((a) => a.code === code);
          const count = ac?.categories.reduce((s, c) => s + (c.instrumentCount ?? 0), 0) ?? 0;
          return (
            <div key={code} className={cardClass}>
              <p className="text-xs text-muted-foreground">{tradableAssetClassLabel(code)}</p>
              <p className="mt-1 text-lg font-semibold text-foreground">
                {ac?.categories.length ?? 0} دسته · {count} نماد
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
