"use client";

import type { SwapTradeRecord } from "@/lib/trading/swap-trade.types";
import { useTranslations } from "next-intl";

function fmtTime(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 19);
  }
}

function sideLabel(trade: SwapTradeRecord): "buy" | "sell" {
  return trade.from === "USDT" ? "buy" : "sell";
}

export function SwapHistoryPanel({
  history,
  loading,
  onRefresh,
  locale = "fa",
}: {
  history: SwapTradeRecord[];
  loading?: boolean;
  onRefresh?: () => void;
  locale?: string;
}) {
  const t = useTranslations("spot");

  return (
    <section className="flex min-h-0 shrink-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <h3 className="text-xs font-medium text-foreground">
          {t("history")}{" "}
          <span className="text-muted-foreground">({history.length})</span>
        </h3>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="rounded-md border border-border px-2 py-0.5 text-[10px] text-cyan-600 transition hover:border-cyan-500/30 hover:bg-cyan-500/10 disabled:opacity-50 dark:text-cyan-400"
          >
            {loading ? t("historyRefreshing") : t("historyRefresh")}
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="px-3 pb-3 text-[11px] text-muted-foreground">
          {t("historyEmpty")}
        </p>
      ) : (
        <div className="max-h-40 overflow-auto px-1 pb-2">
          <table
            className="w-full min-w-[640px] border-collapse text-[11px]"
            dir="ltr"
          >
            <thead>
              <tr className="text-muted-foreground">
                <th className="px-2 py-1 text-start font-normal">
                  {t("colTime")}
                </th>
                <th className="px-2 py-1 text-start font-normal">
                  {t("historyPair")}
                </th>
                <th className="px-2 py-1 text-start font-normal">
                  {t("historySide")}
                </th>
                <th className="px-2 py-1 text-end font-normal">
                  {t("colAmount")}
                </th>
                <th className="px-2 py-1 text-end font-normal">
                  {t("price")}
                </th>
                <th className="px-2 py-1 text-end font-normal">
                  {t("colTotal")}
                </th>
                <th className="px-2 py-1 text-end font-normal">ID</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => {
                const side = sideLabel(h);
                const qty = side === "buy" ? h.toAmount : h.fromAmount;
                const total = side === "buy" ? h.fromAmount : h.toAmount;
                return (
                  <tr
                    key={h.id}
                    className="border-t border-border-subtle text-muted-foreground transition hover:bg-hover"
                  >
                    <td className="whitespace-nowrap px-2 py-1.5 tabular-nums">
                      {fmtTime(h.createdAt, locale)}
                    </td>
                    <td className="px-2 py-1.5 text-foreground">BTC/USDT</td>
                    <td className="px-2 py-1.5">
                      <span
                        className={
                          side === "buy"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400"
                        }
                      >
                        {side === "buy" ? t("buy") : t("sell")}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-end tabular-nums">
                      {qty} BTC
                    </td>
                    <td className="px-2 py-1.5 text-end tabular-nums text-foreground">
                      {parseFloat(h.price).toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-2 py-1.5 text-end tabular-nums text-foreground">
                      {total} USDT
                    </td>
                    <td className="max-w-[5rem] truncate px-2 py-1.5 text-end text-muted-foreground">
                      {h.id.slice(0, 8)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
