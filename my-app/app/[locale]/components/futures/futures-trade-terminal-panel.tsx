"use client";

import type { FuturesPaperSnapshot } from "@/lib/trading/sarafy-futures-broker";
import { OrderStatus, Side } from "@/lib/trading/tv-constants";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

type Tab = "positions" | "orders" | "trades";

function fmtTime(ms: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date(ms));
  } catch {
    return String(ms);
  }
}

function sideLabel(side: number): "long" | "short" {
  return side === Side.Buy ? "long" : "short";
}

function orderStatusLabel(status: number, t: ReturnType<typeof useTranslations>): string {
  if (status === OrderStatus.Filled) return t("statusFilled");
  if (status === OrderStatus.Rejected) return t("statusRejected");
  if (status === OrderStatus.Canceled) return t("statusCanceled");
  return t("statusOther");
}

function pnlClass(value: number): string {
  if (value > 0) return "text-emerald-600 dark:text-emerald-400";
  if (value < 0) return "text-red-600 dark:text-red-400";
  return "text-muted-foreground";
}

export function FuturesTradeTerminalPanel({
  snapshot,
  closingPositionId,
  onClosePosition,
}: {
  snapshot: FuturesPaperSnapshot;
  closingPositionId?: string | null;
  onClosePosition?: (positionId: string) => void;
}) {
  const t = useTranslations("futures");
  const locale = useLocale();
  const [tab, setTab] = useState<Tab>("positions");

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "positions", label: t("tabPositions"), count: snapshot.positions.length },
    { id: "orders", label: t("tabOrders"), count: snapshot.orderHistory.length },
    { id: "trades", label: t("tabTrades"), count: snapshot.executions.length },
  ];

  return (
    <section className="flex min-h-0 shrink-0 flex-col border-t border-border bg-surface-elevated">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex flex-wrap items-center gap-3 text-[10px] tabular-nums" dir="ltr">
          <span className="text-muted-foreground">
            {t("equity")}:{" "}
            <span className="font-medium text-foreground">
              {snapshot.equityUsdt.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </span>
          <span className="text-muted-foreground">
            {t("unrealizedPl")}:{" "}
            <span className={`font-medium ${pnlClass(snapshot.unrealizedPl)}`}>
              {snapshot.unrealizedPl.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </span>
          <span className="text-muted-foreground">
            {t("margin")}:{" "}
            <span className="font-medium text-foreground">
              {snapshot.marginUsdt.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </span>
        </div>
        <div className="flex gap-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded px-2 py-1 text-[10px] transition ${
                tab === item.id
                  ? "bg-hover font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-44 overflow-auto px-1 pb-2">
        {tab === "positions" ? (
          snapshot.positions.length === 0 ? (
            <p className="px-3 py-3 text-[11px] text-muted-foreground">{t("positionsEmpty")}</p>
          ) : (
            <table className="w-full min-w-[720px] border-collapse text-[11px]" dir="ltr">
              <thead>
                <tr className="text-muted-foreground">
                  <th className="px-2 py-1 text-start font-normal">{t("colSymbol")}</th>
                  <th className="px-2 py-1 text-start font-normal">{t("colSide")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("colSize")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("colEntry")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("markPrice")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("leverage")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("stopLoss")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("takeProfit")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("unrealizedPl")}</th>
                  {onClosePosition ? (
                    <th className="px-2 py-1 text-end font-normal">{t("colAction")}</th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {snapshot.positions.map((p) => {
                  const side = sideLabel(p.side);
                  return (
                    <tr
                      key={p.id}
                      className="border-t border-border/50 hover:bg-hover/50"
                    >
                      <td className="px-2 py-1.5 text-foreground">{p.symbol}</td>
                      <td className="px-2 py-1.5">
                        <span
                          className={
                            side === "long"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }
                        >
                          {side === "long" ? t("long") : t("short")}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-end tabular-nums">{p.qty.toFixed(4)}</td>
                      <td className="px-2 py-1.5 text-end tabular-nums">
                        {p.avgPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-2 py-1.5 text-end tabular-nums">
                        {p.markPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-2 py-1.5 text-end tabular-nums">{p.leverage}x</td>
                      <td className="px-2 py-1.5 text-end tabular-nums text-muted-foreground">
                        {p.stopLoss != null
                          ? p.stopLoss.toLocaleString(undefined, { maximumFractionDigits: 2 })
                          : "—"}
                      </td>
                      <td className="px-2 py-1.5 text-end tabular-nums text-muted-foreground">
                        {p.takeProfit != null
                          ? p.takeProfit.toLocaleString(undefined, { maximumFractionDigits: 2 })
                          : "—"}
                      </td>
                      <td className={`px-2 py-1.5 text-end tabular-nums ${pnlClass(p.unrealizedPl)}`}>
                        {p.unrealizedPl.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </td>
                      {onClosePosition ? (
                        <td className="px-2 py-1.5 text-end">
                          <button
                            type="button"
                            disabled={closingPositionId === p.id}
                            onClick={() => onClosePosition(p.id)}
                            className="rounded border border-border px-2 py-0.5 text-[10px] text-muted-foreground hover:border-red-500/40 hover:text-red-600 disabled:opacity-50 dark:hover:text-red-400"
                          >
                            {closingPositionId === p.id ? "…" : t("close")}
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : null}

        {tab === "orders" ? (
          snapshot.orderHistory.length === 0 ? (
            <p className="px-3 py-3 text-[11px] text-muted-foreground">{t("ordersEmpty")}</p>
          ) : (
            <table className="w-full min-w-[640px] border-collapse text-[11px]" dir="ltr">
              <thead>
                <tr className="text-muted-foreground">
                  <th className="px-2 py-1 text-start font-normal">{t("colTime")}</th>
                  <th className="px-2 py-1 text-start font-normal">{t("colSymbol")}</th>
                  <th className="px-2 py-1 text-start font-normal">{t("colSide")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("colSize")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("colPrice")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("colStatus")}</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.orderHistory.map((o) => {
                  const side = sideLabel(o.side);
                  return (
                    <tr
                      key={o.id}
                      className="border-t border-border/50 hover:bg-hover/50"
                    >
                      <td className="whitespace-nowrap px-2 py-1.5 tabular-nums text-muted-foreground">
                        {o.updateTime ? fmtTime(o.updateTime, locale) : "—"}
                      </td>
                      <td className="px-2 py-1.5 text-foreground">{o.symbol}</td>
                      <td className="px-2 py-1.5">
                        <span
                          className={
                            side === "long"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }
                        >
                          {side === "long" ? t("long") : t("short")}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-end tabular-nums">{o.qty.toFixed(4)}</td>
                      <td className="px-2 py-1.5 text-end tabular-nums">
                        {o.avgPrice != null
                          ? o.avgPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })
                          : "—"}
                      </td>
                      <td className="px-2 py-1.5 text-end text-muted-foreground">
                        {orderStatusLabel(o.status, t)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : null}

        {tab === "trades" ? (
          snapshot.executions.length === 0 ? (
            <p className="px-3 py-3 text-[11px] text-muted-foreground">{t("tradesEmpty")}</p>
          ) : (
            <table className="w-full min-w-[640px] border-collapse text-[11px]" dir="ltr">
              <thead>
                <tr className="text-muted-foreground">
                  <th className="px-2 py-1 text-start font-normal">{t("colTime")}</th>
                  <th className="px-2 py-1 text-start font-normal">{t("colSymbol")}</th>
                  <th className="px-2 py-1 text-start font-normal">{t("colSide")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("colSize")}</th>
                  <th className="px-2 py-1 text-end font-normal">{t("colPrice")}</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.executions.map((e) => {
                  const side = sideLabel(e.side);
                  return (
                    <tr
                      key={e.id}
                      className="border-t border-border/50 hover:bg-hover/50"
                    >
                      <td className="whitespace-nowrap px-2 py-1.5 tabular-nums text-muted-foreground">
                        {fmtTime(e.time, locale)}
                      </td>
                      <td className="px-2 py-1.5 text-foreground">{e.symbol}</td>
                      <td className="px-2 py-1.5">
                        <span
                          className={
                            side === "long"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }
                        >
                          {side === "long" ? t("long") : t("short")}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-end tabular-nums">{e.qty.toFixed(4)}</td>
                      <td className="px-2 py-1.5 text-end tabular-nums">
                        {e.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : null}
      </div>
    </section>
  );
}
