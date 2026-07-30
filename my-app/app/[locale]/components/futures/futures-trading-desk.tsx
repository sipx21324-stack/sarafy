"use client";

import { FuturesOrderPanel } from "@/app/[locale]/components/futures/futures-order-panel";
import { FuturesTradeTerminalPanel } from "@/app/[locale]/components/futures/futures-trade-terminal-panel";
import { MarketSidePanel } from "@/app/[locale]/components/spot/market-side-panel";
import { MarketTickerBar } from "@/app/[locale]/components/spot/market-ticker-bar";
import {
  FuturesTradingTerminal,
  type FuturesTerminalHandle,
} from "@/app/[locale]/components/futures-trading-terminal";
import {
  fetchMarketTicker,
  fetchOrderBook,
  fetchRecentTrades,
  type MarketTicker,
  type OrderBookSnapshot,
  type RecentTrade,
} from "@/lib/market-public";
import type { FuturesPaperSnapshot } from "@/lib/trading/sarafy-futures-broker";
import { notify } from "@/lib/toast";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

const SYMBOL = "BTC/USDT";
const BOOK_MS = 2_000;
const TRADES_MS = 3_000;
const TICKER_MS = 12_000;
const LEV_OPTIONS = [1, 2, 5, 10, 20];
const ACCOUNT_MS = 2_000;

const EMPTY_SNAPSHOT: FuturesPaperSnapshot = {
  marginUsdt: 0,
  equityUsdt: 0,
  unrealizedPl: 0,
  positions: [],
  orderHistory: [],
  executions: [],
};

type FuturesDeskVariant = "futures" | "practice";

export function FuturesTradingDesk({
  variant = "futures",
  demoAccountId,
  initialMarginUsdt,
}: {
  variant?: FuturesDeskVariant;
  demoAccountId?: string;
  initialMarginUsdt?: number;
}) {
  const t = useTranslations("futures");
  const isPractice = variant === "practice";
  const terminalRef = useRef<FuturesTerminalHandle>(null);

  const [ticker, setTicker] = useState<MarketTicker | null>(null);
  const [book, setBook] = useState<OrderBookSnapshot | null>(null);
  const [trades, setTrades] = useState<RecentTrade[]>([]);
  const [leverage, setLeverage] = useState(10);
  const [marginUsdt, setMarginUsdt] = useState(initialMarginUsdt ?? 10_000);
  const [side, setSide] = useState<"long" | "short">("long");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [closingPositionId, setClosingPositionId] = useState<string | null>(null);
  const [accountSnapshot, setAccountSnapshot] = useState<FuturesPaperSnapshot>(EMPTY_SNAPSHOT);

  const lastPrice = ticker?.price ?? null;

  const refreshAccountSnapshot = useCallback(() => {
    const snap = terminalRef.current?.getAccountSnapshot();
    if (snap) setAccountSnapshot(snap);
  }, []);

  const refreshTicker = useCallback(async () => {
    const row = await fetchMarketTicker(SYMBOL);
    if (row) setTicker(row);
  }, []);

  const refreshBook = useCallback(async () => {
    const data = await fetchOrderBook(SYMBOL);
    if (data) setBook(data);
  }, []);

  const refreshTrades = useCallback(async () => {
    setTrades(await fetchRecentTrades(SYMBOL, 50));
  }, []);

  useEffect(() => {
    void refreshTicker();
    void refreshBook();
    void refreshTrades();
    const a = setInterval(() => void refreshTicker(), TICKER_MS);
    const b = setInterval(() => void refreshBook(), BOOK_MS);
    const c = setInterval(() => void refreshTrades(), TRADES_MS);
    return () => {
      clearInterval(a);
      clearInterval(b);
      clearInterval(c);
    };
  }, [refreshTicker, refreshBook, refreshTrades]);

  useEffect(() => {
    if (initialMarginUsdt != null) {
      setMarginUsdt(initialMarginUsdt);
    }
  }, [initialMarginUsdt, demoAccountId]);

  useEffect(() => {
    terminalRef.current?.setLeverage(leverage);
  }, [leverage]);

  useEffect(() => {
    refreshAccountSnapshot();
    const id = setInterval(refreshAccountSnapshot, ACCOUNT_MS);
    return () => clearInterval(id);
  }, [refreshAccountSnapshot, demoAccountId, lastPrice]);

  async function handleClosePosition(positionId: string) {
    setClosingPositionId(positionId);
    try {
      await terminalRef.current?.closePosition(positionId);
      refreshAccountSnapshot();
      notify.success(t("positionClosed"));
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("orderFailed"));
    } finally {
      setClosingPositionId(null);
    }
  }

  function handlePctSelect(pct: number) {
    const px = lastPrice ?? 0;
    if (px <= 0) return;
    const usable = marginUsdt * (pct / 100);
    const qty = (usable * leverage) / px;
    setAmount(qty > 0 ? qty.toFixed(4) : "");
  }

  async function handleSubmit(orderSide: "long" | "short") {
    const qty = parseFloat(amount);
    const price = lastPrice ?? book?.asks?.[0]?.price ?? book?.bids?.[0]?.price ?? 0;
    if (!Number.isFinite(qty) || qty <= 0) {
      notify.error(t("invalidSize"));
      return;
    }
    if (!price || price <= 0) {
      notify.error(t("noPrice"));
      return;
    }
    if (isPractice && !demoAccountId) {
      notify.error(t("selectDemoAccount"));
      return;
    }
    setSubmitting(true);
    setSide(orderSide);
    try {
      await terminalRef.current?.submitMarketOrder({
        side: orderSide,
        qty,
        price,
      });
      notify.success(orderSide === "long" ? t("orderFilledLong") : t("orderFilledShort"));
      setAmount("");
      refreshAccountSnapshot();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("orderFailed"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`flex min-h-0 flex-1 flex-col overflow-hidden bg-background ${
        isPractice ? "" : "rounded-xl border border-violet-500/20"
      }`}
    >
      <div
        className={`flex items-center justify-between gap-3 border-b px-3 py-1.5 text-[11px] ${
          isPractice
            ? "border-emerald-500/15 bg-surface-elevated"
            : "border-violet-500/20 bg-violet-500/10 dark:border-violet-500/10 dark:bg-violet-950/20"
        }`}
      >
        <span className="font-medium tabular-nums text-foreground" dir="ltr">
          {SYMBOL}
        </span>
        <span className="tabular-nums text-muted-foreground" dir="ltr">
          {t("margin")}: {marginUsdt.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </span>
        <div className="flex items-center gap-2">
          {LEV_OPTIONS.map((lev) => (
            <button
              key={lev}
              type="button"
              onClick={() => setLeverage(lev)}
              className={`rounded px-1.5 py-0.5 tabular-nums ${
                leverage === lev
                  ? isPractice
                    ? "bg-emerald-600 text-white"
                    : "bg-violet-600 text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {lev}x
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              terminalRef.current?.resetPaper();
              setMarginUsdt(initialMarginUsdt ?? 10_000);
              refreshAccountSnapshot();
              notify.info(t("resetDone"));
            }}
            className="text-muted-foreground hover:text-foreground"
          >
            {t("resetPaper")}
          </button>
        </div>
      </div>

      <MarketTickerBar symbol={SYMBOL} ticker={ticker} />

      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_220px_200px]">
        <div className="min-h-[420px] xl:min-h-0">
          <FuturesTradingTerminal
            ref={terminalRef}
            symbol={SYMBOL}
            leverage={leverage}
            lastPrice={lastPrice}
            demoAccountId={demoAccountId}
            onMarginChanged={setMarginUsdt}
            className="h-full min-h-[420px] xl:min-h-0"
          />
        </div>

        <div className="min-h-[320px] border-t border-border xl:min-h-0 xl:border-t-0">
          <MarketSidePanel
            book={book}
            trades={trades}
            lastPrice={lastPrice}
            onPriceClick={(p) => {
              if (p <= 0) return;
              const usable = marginUsdt * 0.25;
              const qty = (usable * leverage) / p;
              setAmount(qty > 0 ? qty.toFixed(4) : "");
            }}
          />
        </div>

        <div className="min-h-[280px] border-t border-border xl:min-h-0 xl:border-t-0">
          <FuturesOrderPanel
            side={side}
            leverage={leverage}
            amount={amount}
            lastPrice={lastPrice}
            marginUsdt={marginUsdt}
            submitting={submitting}
            variant={variant}
            onSideChange={setSide}
            onAmountChange={setAmount}
            onPctSelect={handlePctSelect}
            onSubmit={(s) => void handleSubmit(s)}
          />
        </div>
      </div>

      <FuturesTradeTerminalPanel
        snapshot={accountSnapshot}
        closingPositionId={closingPositionId}
        onClosePosition={(id) => void handleClosePosition(id)}
      />
    </div>
  );
}
