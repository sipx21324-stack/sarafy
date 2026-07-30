"use client";

import {
  fetchTradableInstruments,
  tradableAssetClassLabel,
  updateTradableInstrument,
  type TradableAssetClass,
  type TradableInstrument,
} from "@/lib/api";
import { cardClass } from "../../components/auth-ui";
import { CryptoTradeablesTable } from "./crypto-tradeables-table";
import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const OTHER_CLASSES: TradableAssetClass[] = [
  "FOREX",
  "COMMODITY",
  "STOCK_US",
  "STOCK_IR",
];

function BoolBadge({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
        on
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "bg-muted-foreground/10 text-muted-foreground"
      }`}
    >
      {label}
    </span>
  );
}

function OtherAssetTable({ assetClass }: { assetClass: TradableAssetClass }) {
  const [items, setItems] = useState<TradableInstrument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await fetchTradableInstruments({ assetClass }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }, [assetClass]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleFlag(
    id: string,
    key: "spotLive" | "spotPaper" | "futuresPaper" | "priceFeed" | "isHot" | "isNew",
    value: boolean,
  ) {
    setSavingId(id);
    try {
      await updateTradableInstrument(id, { [key]: value });
      setItems((prev) =>
        prev.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <>
      {error && (
        <p className="mb-4 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <div className={`${cardClass} overflow-x-auto p-0`}>
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-elevated text-muted-foreground">
              <th className="px-4 py-3 text-start font-medium">نماد</th>
              <th className="px-4 py-3 text-start font-medium">نام</th>
              <th className="px-4 py-3 text-start font-medium">دسته</th>
              <th className="px-4 py-3 text-start font-medium">Hot</th>
              <th className="px-4 py-3 text-start font-medium">Spot زنده</th>
              <th className="px-4 py-3 text-start font-medium">Spot دمو</th>
            </tr>
          </thead>
          <tbody>
            {loading && items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  در حال بارگذاری…
                </td>
              </tr>
            )}
            {items.map((row) => (
              <tr key={row.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-medium" dir="ltr">
                  {row.symbol}
                </td>
                <td className="px-4 py-3">
                  <p>{row.nameFa}</p>
                  <p className="text-xs text-muted-foreground">{row.nameEn}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {row.category?.nameFa ?? "—"}
                </td>
                {(["isHot", "spotLive", "spotPaper"] as const).map((key) => (
                  <td key={key} className="px-4 py-3">
                    <button
                      type="button"
                      disabled={savingId === row.id}
                      onClick={() => void toggleFlag(row.id, key, !row[key])}
                      className="disabled:opacity-50"
                    >
                      <BoolBadge on={row[key]} label={row[key] ? "بله" : "خیر"} />
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm hover:bg-hover disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </button>
      </div>
    </>
  );
}

export function TradeableClient() {
  const [assetClass, setAssetClass] = useState<TradableAssetClass>("CRYPTO");

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">تریدبل‌ها</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {assetClass === "CRYPTO"
            ? "لیست کامل ارز دیجیتال از Zero Market با قیمت لحظه‌ای"
            : "نمادهای ثبت‌شده در دیتابیس"}
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setAssetClass("CRYPTO")}
          className={`rounded-full px-4 py-2 text-sm transition ${
            assetClass === "CRYPTO"
              ? "bg-foreground font-medium text-background"
              : "border border-border text-muted-foreground hover:bg-hover"
          }`}
        >
          {tradableAssetClassLabel("CRYPTO")}
        </button>
        {OTHER_CLASSES.map((ac) => (
          <button
            key={ac}
            type="button"
            onClick={() => setAssetClass(ac)}
            className={`rounded-full px-4 py-2 text-sm transition ${
              assetClass === ac
                ? "bg-foreground font-medium text-background"
                : "border border-border text-muted-foreground hover:bg-hover"
            }`}
          >
            {tradableAssetClassLabel(ac)}
          </button>
        ))}
      </div>

      {assetClass === "CRYPTO" ? (
        <CryptoTradeablesTable />
      ) : (
        <OtherAssetTable assetClass={assetClass} />
      )}
    </div>
  );
}
