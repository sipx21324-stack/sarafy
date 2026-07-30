"use client";

import { FiatConvertBar } from "@/app/[locale]/components/spot/fiat-convert-bar";
import { SpotAiPicksStrip } from "@/app/[locale]/components/spot/spot-ai-picks-strip";
import { SpotWatchlistSidebar } from "@/app/[locale]/components/spot/spot-watchlist-sidebar";
import { SwapHistoryPanel } from "@/app/[locale]/components/spot/swap-history-panel";
import {
  TradePanel,
  type OrderType,
  type TradeSide,
} from "@/app/[locale]/components/spot/trade-panel";
import { buyUsdtWithFiat, executeSwap, type LedgerSummary } from "@/lib/api";
import type { SwapTradeRecord } from "@/lib/trading/swap-trade.types";
import { computeAiPicks } from "@/lib/spot-ai-picks";
import {
  fetchMarketTicker,
  fetchZeroMarkets,
  type MarketTicker,
} from "@/lib/market-public";
import { notify } from "@/lib/toast";
import type { ZeroMarketMajorRow } from "@/lib/zero-market-majors";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";

const TICKER_MS = 12_000;
const MARKETS_MS = 12_000;
const TRADABLE_BASE = "BTC";

export function SpotTradingDesk({
  ledger,
  fiatBalanceToman = "0",
  usdtRateToman = "",
  swapHistory = [],
  historyLoading = false,
  onBalancesChanged,
  onFiatChanged,
  onHistoryRefresh,
}: {
  ledger: LedgerSummary | null;
  fiatBalanceToman?: string;
  usdtRateToman?: string;
  swapHistory?: SwapTradeRecord[];
  historyLoading?: boolean;
  onBalancesChanged?: (balances: LedgerSummary["balances"]) => void;
  onFiatChanged?: (toman: string) => void;
  onHistoryRefresh?: () => void;
}) {
  const t = useTranslations("spot");
  const locale = useLocale();

  const [activeSymbol, setActiveSymbol] = useState("BTC/USDT");
  const [markets, setMarkets] = useState<ZeroMarketMajorRow[]>([]);
  const [marketsLoading, setMarketsLoading] = useState(true);
  const [ticker, setTicker] = useState<MarketTicker | null>(null);
  const [side, setSide] = useState<TradeSide>("buy");
  const [orderType] = useState<OrderType>("market");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const baseAsset = activeSymbol.split("/")[0] ?? "BTC";
  const tradable = baseAsset === TRADABLE_BASE;
  const lastPrice = ticker?.price ?? null;

  const aiPicks = useMemo(() => computeAiPicks(markets), [markets]);

  const refreshMarkets = useCallback(async () => {
    const data = await fetchZeroMarkets();
    setMarkets(data.markets);
    setMarketsLoading(false);
  }, []);

  const refreshTicker = useCallback(async () => {
    const row = await fetchMarketTicker(activeSymbol);
    if (row) setTicker(row);
  }, [activeSymbol]);

  useEffect(() => {
    void refreshMarkets();
    const id = setInterval(() => void refreshMarkets(), MARKETS_MS);
    return () => clearInterval(id);
  }, [refreshMarkets]);

  useEffect(() => {
    void refreshTicker();
    const id = setInterval(() => void refreshTicker(), TICKER_MS);
    return () => clearInterval(id);
  }, [refreshTicker]);

  function handlePctSelect(pct: number) {
    const availUsdt = parseFloat(ledger?.balances.USDT ?? "0") || 0;
    const availBtc = parseFloat(ledger?.balances.BTC ?? "0") || 0;
    const rate = parseFloat(usdtRateToman) || 0;
    const fiatAvail = parseFloat(fiatBalanceToman) || 0;
    const px = lastPrice ?? 0;

    if (side === "buy" && px > 0) {
      const fiatAsUsdt = rate > 0 ? fiatAvail / rate : 0;
      const totalUsdt = availUsdt + fiatAsUsdt;
      const usdt = (totalUsdt * pct) / 100;
      setAmount((usdt / px).toFixed(6));
    } else {
      setAmount(((availBtc * pct) / 100).toFixed(6));
    }
  }

  async function ensureUsdtForBuy(neededUsdt: number): Promise<boolean> {
    const availUsdt = parseFloat(ledger?.balances.USDT ?? "0") || 0;
    if (availUsdt >= neededUsdt - 0.001) return true;

    const shortfall = neededUsdt - availUsdt;
    const rate = parseFloat(usdtRateToman) || 0;
    if (rate <= 0) {
      notify.error(t("fiatRateUnavailable"));
      return false;
    }

    const fiatAvail = parseFloat(fiatBalanceToman) || 0;
    const tomanNeeded = Math.ceil(shortfall * rate * 1.02);
    if (tomanNeeded > fiatAvail) {
      notify.error(t("insufficientFiat"));
      return false;
    }

    try {
      const buy = await buyUsdtWithFiat({ amountToman: String(tomanNeeded) });
      onBalancesChanged?.(buy.balances);
      onFiatChanged?.(buy.fiatBalanceToman);
      return true;
    } catch (e) {
      notify.error(e instanceof Error ? e.message : t("errorGeneric"));
      return false;
    }
  }

  async function handleSubmit() {
    if (!amount.trim() || !tradable) return;

    const px = lastPrice ?? 0;
    if (px <= 0) {
      notify.error(t("priceUnavailable"));
      return;
    }

    setSubmitting(true);
    try {
      const qty = parseFloat(amount);
      if (!Number.isFinite(qty) || qty <= 0) return;

      if (side === "buy") {
        const neededUsdt = qty * px;
        if (neededUsdt < 10) {
          notify.error(t("minUsdtTrade"));
          return;
        }
        const funded = await ensureUsdtForBuy(neededUsdt);
        if (!funded) return;

        const res = await executeSwap({
          fromAsset: "USDT",
          toAsset: "BTC",
          amount: neededUsdt.toFixed(8),
        });
        onBalancesChanged?.(res.balances);
      } else {
        const res = await executeSwap({
          fromAsset: "BTC",
          toAsset: "USDT",
          amount: qty.toFixed(8),
        });
        onBalancesChanged?.(res.balances);
      }

      notify.success(t("swapSuccess"));
      setAmount("");
      onHistoryRefresh?.();
    } catch (e) {
      notify.error(e instanceof Error ? e.message : t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  const changePct =
    ticker?.change24h != null
      ? `${ticker.change24h >= 0 ? "+" : ""}${ticker.change24h.toFixed(2)}%`
      : null;

  const activeMarket = markets.find((m) => m.symbol === activeSymbol);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <SpotAiPicksStrip
        picks={aiPicks}
        activeSymbol={activeSymbol}
        onSelect={setActiveSymbol}
        loading={marketsLoading}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:gap-0">
        <SpotWatchlistSidebar
          markets={markets}
          activeSymbol={activeSymbol}
          onSelect={setActiveSymbol}
          className="w-full border-b border-border lg:w-[220px] lg:border-b-0 lg:border-r"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-4 bg-background px-0 lg:px-4">
        <div className="rounded-xl border border-border bg-popover px-4 py-3 shadow-sm">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground" dir="ltr">{activeSymbol}</p>
              {activeMarket && (
                <p className="text-[10px] text-muted-foreground">
                  {locale === "fa" ? activeMarket.nameFa : activeMarket.nameEn}
                </p>
              )}
              <p
                className="text-2xl font-semibold tabular-nums text-foreground"
                dir="ltr"
              >
                {lastPrice != null
                  ? lastPrice.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : "—"}
              </p>
            </div>
            {changePct && (
              <span
                className={`text-sm font-medium tabular-nums ${
                  (ticker?.change24h ?? 0) >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
                dir="ltr"
              >
                {changePct}
              </span>
            )}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">{t("swapHint")}</p>
          {!tradable && (
            <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
              {t("tradeBtcOnly", { symbol: activeSymbol })}
            </p>
          )}
        </div>

        {tradable ? (
          <div className="overflow-hidden rounded-xl border border-border bg-popover shadow-sm">
            <FiatConvertBar
              fiatBalanceToman={fiatBalanceToman}
              usdtBalance={ledger?.balances.USDT ?? "0"}
              rateToman={usdtRateToman}
              onConverted={({ fiatBalanceToman: fiat, balances }) => {
                onFiatChanged?.(fiat);
                onBalancesChanged?.(balances);
              }}
            />
            <TradePanel
              ledger={ledger}
              side={side}
              orderType={orderType}
              price={price}
              amount={amount}
              lastPrice={lastPrice}
              submitting={submitting}
              baseAsset={baseAsset}
              onSideChange={setSide}
              onOrderTypeChange={() => {}}
              onPriceChange={setPrice}
              onAmountChange={setAmount}
              onPctSelect={handlePctSelect}
              onSubmit={() => void handleSubmit()}
              simple
            />
          </div>
        ) : null}

        <div className="overflow-hidden rounded-xl border border-border bg-popover shadow-sm">
          <SwapHistoryPanel
            history={swapHistory}
            loading={historyLoading}
            onRefresh={onHistoryRefresh}
            locale={locale}
          />
        </div>
      </div>
      </div>
    </div>
  );
}
