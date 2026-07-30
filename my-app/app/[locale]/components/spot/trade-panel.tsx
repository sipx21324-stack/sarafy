"use client";

import type { LedgerSummary } from "@/lib/api";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

export type TradeSide = "buy" | "sell";
export type OrderType = "limit" | "market";

export function TradePanel({
  ledger,
  side,
  orderType,
  price,
  amount,
  lastPrice,
  submitting,
  onSideChange,
  onOrderTypeChange,
  onPriceChange,
  onAmountChange,
  onPctSelect,
  onSubmit,
  simple = false,
  baseAsset = "BTC",
}: {
  ledger: LedgerSummary | null;
  side: TradeSide;
  orderType: OrderType;
  price: string;
  amount: string;
  lastPrice: number | null;
  submitting: boolean;
  onSideChange: (s: TradeSide) => void;
  onOrderTypeChange: (t: OrderType) => void;
  onPriceChange: (v: string) => void;
  onAmountChange: (v: string) => void;
  onPctSelect: (pct: number) => void;
  onSubmit: () => void;
  simple?: boolean;
  baseAsset?: string;
}) {
  const t = useTranslations("spot");

  const availUsdt = parseFloat(ledger?.balances.USDT ?? "0") || 0;
  const availBtc = parseFloat(ledger?.balances.BTC ?? "0") || 0;
  const availLabel =
    side === "buy"
      ? `${availUsdt.toFixed(4)} USDT`
      : `${availBtc.toFixed(6)} BTC`;

  const estTotal = useMemo(() => {
    const q = parseFloat(amount);
    const p =
      orderType === "market"
        ? (lastPrice ?? 0)
        : parseFloat(price) || (lastPrice ?? 0);
    if (!Number.isFinite(q) || !Number.isFinite(p)) return null;
    return q * p;
  }, [amount, price, orderType, lastPrice]);

  return (
    <div className="flex flex-col bg-transparent p-4">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-hover p-1">
        <SideBtn
          active={side === "buy"}
          label={t("buy")}
          tone="buy"
          onClick={() => onSideChange("buy")}
        />
        <SideBtn
          active={side === "sell"}
          label={t("sell")}
          tone="sell"
          onClick={() => onSideChange("sell")}
        />
      </div>

      {!simple && (
        <div className="mt-3 flex gap-1 text-xs">
          {(["limit", "market"] as const).map((ot) => (
            <button
              key={ot}
              type="button"
              onClick={() => onOrderTypeChange(ot)}
              className={`rounded-md px-3 py-1.5 capitalize transition ${
                orderType === ot
                  ? "bg-hover text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {ot === "limit" ? t("limit") : t("market")}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 space-y-3 text-xs">
        {!simple && orderType === "limit" && (
          <Field
            label={`${t("price")} (USDT)`}
            value={price}
            onChange={onPriceChange}
            placeholder={lastPrice != null ? String(lastPrice) : "0"}
          />
        )}

        <Field
          label={`${t("amount")} (${baseAsset})`}
          value={amount}
          onChange={onAmountChange}
          placeholder="0"
        />

        <div className="flex gap-1">
          {[25, 50, 75, 100].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => onPctSelect(pct)}
              className="flex-1 rounded border border-border py-1 text-[10px] text-muted-foreground transition hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-300"
            >
              {pct}%
            </button>
          ))}
        </div>

        <div className="flex justify-between text-muted-foreground">
          <span>{t("avail")}</span>
          <span className="tabular-nums text-foreground" dir="ltr">
            {availLabel}
          </span>
        </div>

        {estTotal != null && (
          <div className="flex justify-between text-muted-foreground">
            <span>{t("estTotal")}</span>
            <span className="tabular-nums text-foreground" dir="ltr">
              ≈ {estTotal.toFixed(2)} USDT
            </span>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={submitting || !amount.trim() || lastPrice == null}
        onClick={onSubmit}
        className={`mt-4 w-full rounded-lg py-3 text-sm font-bold transition disabled:opacity-50 ${
          side === "buy"
            ? "bg-emerald-500 text-accent-on hover:bg-emerald-400"
            : "bg-red-500 text-white hover:bg-red-400"
        }`}
      >
        {submitting
          ? t("submitting")
          : side === "buy"
            ? t("buyAsset", { asset: baseAsset })
            : t("sellAsset", { asset: baseAsset })}
      </button>

      {simple && (
        <p className="mt-2 text-center text-[10px] text-muted-foreground">
          {t("marketOrder")}
        </p>
      )}

      {!simple && orderType === "limit" && (
        <p className="mt-2 text-center text-[10px] text-muted-foreground">
          {t("limitSoon")}
        </p>
      )}
    </div>
  );
}

function SideBtn({
  active,
  label,
  tone,
  onClick,
}: {
  active: boolean;
  label: string;
  tone: "buy" | "sell";
  onClick: () => void;
}) {
  const activeCls =
    tone === "buy"
      ? "bg-emerald-500 text-accent-on"
      : "bg-red-500 text-white";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md py-2 text-sm font-semibold transition ${
        active ? activeCls : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        dir="ltr"
        className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-cyan-500/50"
      />
    </label>
  );
}
