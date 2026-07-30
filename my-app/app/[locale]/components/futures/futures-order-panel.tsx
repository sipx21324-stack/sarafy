"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";

export function FuturesOrderPanel({
  side,
  leverage,
  amount,
  lastPrice,
  marginUsdt,
  submitting,
  variant = "futures",
  onSideChange,
  onAmountChange,
  onPctSelect,
  onSubmit,
}: {
  side: "long" | "short";
  leverage: number;
  amount: string;
  lastPrice: number | null;
  marginUsdt: number;
  submitting: boolean;
  variant?: "futures" | "practice";
  onSideChange: (s: "long" | "short") => void;
  onAmountChange: (v: string) => void;
  onPctSelect: (pct: number) => void;
  onSubmit: (side: "long" | "short") => void;
}) {
  const t = useTranslations("futures");
  const isPractice = variant === "practice";

  const estMargin = useMemo(() => {
    const q = parseFloat(amount);
    const p = lastPrice ?? 0;
    if (!Number.isFinite(q) || q <= 0 || p <= 0) return null;
    return (q * p) / leverage;
  }, [amount, lastPrice, leverage]);

  return (
    <div className="flex h-full min-h-0 flex-col border-s border-border bg-surface-elevated p-3">
      <div className="mb-3 flex items-center justify-between text-[10px] text-muted-foreground">
        <span>{t("leverage")}</span>
        <span className="tabular-nums font-medium text-foreground">{leverage}x</span>
      </div>

      <div className="mb-3 flex gap-1">
        {[25, 50, 75, 100].map((pct) => (
          <button
            key={pct}
            type="button"
            onClick={() => onPctSelect(pct)}
            className="flex-1 rounded border border-border py-1 text-[10px] text-muted-foreground hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-300"
          >
            {pct}%
          </button>
        ))}
      </div>

      <label className="mb-1 text-[10px] text-muted-foreground">{t("sizeBtc")}</label>
      <input
        value={amount}
        onChange={(e) => onAmountChange(e.target.value)}
        placeholder="0.001"
        dir="ltr"
        className={`mb-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm tabular-nums text-foreground outline-none ${
          isPractice ? "focus:border-emerald-500/50" : "focus:border-violet-500/50"
        }`}
        onFocus={() => onSideChange(side)}
      />

      <div className="mb-3 space-y-1 text-[10px] text-muted-foreground">
        <div className="flex justify-between gap-2">
          <span>{t("margin")}</span>
          <span className="tabular-nums text-foreground" dir="ltr">
            {marginUsdt.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT
          </span>
        </div>
        {estMargin != null ? (
          <div className="flex justify-between gap-2">
            <span>{t("estMargin")}</span>
            <span className="tabular-nums text-foreground" dir="ltr">
              {estMargin.toFixed(2)} USDT
            </span>
          </div>
        ) : null}
        {lastPrice != null ? (
          <div className="flex justify-between gap-2">
            <span>{t("markPrice")}</span>
            <span className="tabular-nums text-foreground" dir="ltr">
              {lastPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>
        ) : null}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            onSideChange("long");
            onSubmit("long");
          }}
          className="rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
        >
          {submitting && side === "long" ? "…" : t("buyLong")}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            onSideChange("short");
            onSubmit("short");
          }}
          className="rounded-lg bg-red-600 py-2.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
        >
          {submitting && side === "short" ? "…" : t("sellShort")}
        </button>
      </div>
    </div>
  );
}
