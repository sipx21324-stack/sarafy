"use client";

import {
  ensureTradableInstrument,
  fetchInstrumentAdminDetail,
  updateInstrumentMarketInfo,
  updateInstrumentTradingParams,
  type InstrumentAdminDetail,
} from "@/lib/api";
import { decodeSymbolSlug } from "@/lib/symbol-slug";
import { cardClass, inputClass } from "../../../components/auth-ui";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

function numOrNull(v: string): number | null {
  const t = v.trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isNaN(n) ? null : n;
}

export default function TradeableDetailPage() {
  const params = useParams();
  const symbolSlug = String(params.symbol ?? "");
  const symbol = decodeSymbolSlug(symbolSlug);

  const [detail, setDetail] = useState<InstrumentAdminDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [marketForm, setMarketForm] = useState<Record<string, string>>({});
  const [tradingForm, setTradingForm] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let data: InstrumentAdminDetail;
      try {
        data = await fetchInstrumentAdminDetail(symbolSlug);
      } catch {
        await ensureTradableInstrument(symbol, "CRYPTO");
        data = await fetchInstrumentAdminDetail(symbolSlug);
      }
      setDetail(data);
      const mi = data.marketInfo;
      setMarketForm({
        rank: mi?.rank?.toString() ?? "",
        marketCapUsd: mi?.marketCapUsd ?? "",
        volume24hUsd: mi?.volume24hUsd ?? "",
        circulatingSupply: mi?.circulatingSupply ?? "",
        totalSupply: mi?.totalSupply ?? "",
        introFa: mi?.introFa ?? "",
        introEn: mi?.introEn ?? "",
        websiteUrl: mi?.websiteUrl ?? "",
        explorerUrl: mi?.explorerUrl ?? "",
      });
      const tp = data.tradingParams;
      setTradingForm({
        minLeverage: String(tp.minLeverage),
        maxLeverage: String(tp.maxLeverage),
        makerCommissionPct: tp.makerCommissionPct,
        takerCommissionPct: tp.takerCommissionPct,
        minTradeAmount: tp.minTradeAmount ?? "",
        maxTradeAmount: tp.maxTradeAmount ?? "",
        minNotionalUsd: tp.minNotionalUsd ?? "",
        maxNotionalUsd: tp.maxNotionalUsd ?? "",
        pricePrecision: String(tp.pricePrecision),
        qtyPrecision: String(tp.qtyPrecision),
        liquidationFeePct: tp.liquidationFeePct ?? "",
        limitBuyCapPct: tp.limitBuyCapPct ?? "",
        limitSellFloorPct: tp.limitSellFloorPct ?? "",
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در بارگذاری");
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [symbol, symbolSlug]);

  useEffect(() => {
    void load();
  }, [load]);

  const saveAll = async () => {
    if (!detail) return;
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      await updateInstrumentMarketInfo(detail.instrument.id, {
        rank: numOrNull(marketForm.rank) ?? undefined,
        marketCapUsd: numOrNull(marketForm.marketCapUsd) ?? undefined,
        volume24hUsd: numOrNull(marketForm.volume24hUsd) ?? undefined,
        circulatingSupply: marketForm.circulatingSupply || undefined,
        totalSupply: marketForm.totalSupply || undefined,
        introFa: marketForm.introFa || undefined,
        introEn: marketForm.introEn || undefined,
        websiteUrl: marketForm.websiteUrl || undefined,
        explorerUrl: marketForm.explorerUrl || undefined,
      });
      await updateInstrumentTradingParams(detail.instrument.id, {
        minLeverage: Number(tradingForm.minLeverage),
        maxLeverage: Number(tradingForm.maxLeverage),
        makerCommissionPct: Number(tradingForm.makerCommissionPct),
        takerCommissionPct: Number(tradingForm.takerCommissionPct),
        minTradeAmount: numOrNull(tradingForm.minTradeAmount),
        maxTradeAmount: numOrNull(tradingForm.maxTradeAmount),
        minNotionalUsd: numOrNull(tradingForm.minNotionalUsd),
        maxNotionalUsd: numOrNull(tradingForm.maxNotionalUsd),
        pricePrecision: Number(tradingForm.pricePrecision),
        qtyPrecision: Number(tradingForm.qtyPrecision),
        liquidationFeePct: numOrNull(tradingForm.liquidationFeePct),
        limitBuyCapPct: numOrNull(tradingForm.limitBuyCapPct),
        limitSellFloorPct: numOrNull(tradingForm.limitSellFloorPct),
      });
      setMsg("ذخیره شد.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در ذخیره");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/tradeable"
            className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            بازگشت
          </Link>
          <h1 className="text-xl font-bold text-foreground" dir="ltr">
            {symbol}
          </h1>
          <p className="text-sm text-muted-foreground">
            {detail?.instrument.nameFa} — تنظیمات جزئیات و پارامترهای معاملاتی
          </p>
        </div>
        <button
          type="button"
          disabled={saving || !detail}
          onClick={() => void saveAll()}
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          ذخیره
        </button>
      </div>

      {error && (
        <p className="rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
      {msg && (
        <p className="rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-sm text-emerald-700">
          {msg}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`${cardClass} space-y-4 p-5`}>
          <h2 className="font-semibold">اطلاعات بازار (Info)</h2>
          {(
            [
              ["rank", "رتبه"],
              ["marketCapUsd", "ارزش بازار (USD)"],
              ["volume24hUsd", "حجم ۲۴h (USD)"],
              ["circulatingSupply", "عرضه در گردش"],
              ["totalSupply", "عرضه کل"],
              ["websiteUrl", "وب‌سایت"],
              ["explorerUrl", "اکسپلورر"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
              <input
                className={inputClass}
                value={marketForm[key] ?? ""}
                onChange={(e) =>
                  setMarketForm((f) => ({ ...f, [key]: e.target.value }))
                }
              />
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">معرفی (FA)</span>
            <textarea
              className={`${inputClass} min-h-[80px]`}
              value={marketForm.introFa ?? ""}
              onChange={(e) =>
                setMarketForm((f) => ({ ...f, introFa: e.target.value }))
              }
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Intro (EN)</span>
            <textarea
              className={`${inputClass} min-h-[80px]`}
              value={marketForm.introEn ?? ""}
              onChange={(e) =>
                setMarketForm((f) => ({ ...f, introEn: e.target.value }))
              }
            />
          </label>
        </section>

        <section className={`${cardClass} space-y-4 p-5`}>
          <h2 className="font-semibold">پارامترهای معاملاتی</h2>
          {(
            [
              ["minLeverage", "حداقل لوریج"],
              ["maxLeverage", "حداکثر لوریج"],
              ["makerCommissionPct", "کمیسیون Maker (0.0002 = 0.02%)"],
              ["takerCommissionPct", "کمیسیون Taker"],
              ["minTradeAmount", "حداقل خرید/معامله"],
              ["maxTradeAmount", "حداکثر خرید/معامله"],
              ["minNotionalUsd", "حداقل ارزش سفارش (USD)"],
              ["maxNotionalUsd", "حداکثر ارزش سفارش (USD)"],
              ["pricePrecision", "دقت قیمت"],
              ["qtyPrecision", "دقت مقدار"],
              ["liquidationFeePct", "کارمزد لیکوئید (%)"],
              ["limitBuyCapPct", "سقف Limit Buy (%)"],
              ["limitSellFloorPct", "کف Limit Sell (%)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
              <input
                className={inputClass}
                dir="ltr"
                value={tradingForm[key] ?? ""}
                onChange={(e) =>
                  setTradingForm((f) => ({ ...f, [key]: e.target.value }))
                }
              />
            </label>
          ))}
        </section>
      </div>
    </div>
  );
}
