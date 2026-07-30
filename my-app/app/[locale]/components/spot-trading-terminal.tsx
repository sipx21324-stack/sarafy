"use client";

import { useTheme } from "@/app/[locale]/_components/theme-provider";
import { executeSwap, getStoredUser, type LedgerSummary } from "@/lib/api";
import { getChartThemeConfig } from "@/lib/chart-theme";
import { applyChartWidgetTheme } from "@/lib/chart-widget-theme";
import { SarafyBroker } from "@/lib/trading/sarafy-broker";
import type { SwapTradeRecord } from "@/lib/trading/swap-trade.types";
import { createTvSaveLoadAdapter } from "@/lib/trading/tv-save-load-adapter";
import { OrderType, Side } from "@/lib/trading/tv-constants";
import { createZeroMarketDatafeed } from "@/lib/trading/zero-market-datafeed";
import { useLocale } from "next-intl";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";

const MARKET_API =
  process.env.NEXT_PUBLIC_MARKET_DATA_URL ?? "/api/market";

type TradingViewWidget = {
  remove: () => void;
  onChartReady: (cb: () => void) => void;
  changeTheme?: (theme: "light" | "dark") => Promise<void>;
  applyOverrides?: (overrides: Record<string, string>) => void;
};

type TradingViewGlobal = {
  widget: new (options: Record<string, unknown>) => TradingViewWidget;
};

type DatafeedsGlobal = {
  UDFCompatibleDatafeed: new (
    datafeedUrl: string,
    updateFrequency?: number,
    limited?: {
      maxResponseLength: number;
      expectedOrder: "latestFirst" | "earliestFirst";
    },
  ) => Record<string, unknown>;
};

declare global {
  interface Window {
    TradingView?: TradingViewGlobal;
    Datafeeds?: DatafeedsGlobal;
  }
}

export type SpotTerminalHandle = {
  submitMarketOrder: (params: {
    side: "buy" | "sell";
    qty: number;
    price: number;
  }) => Promise<void>;
  recordSwapFill: (trade: SwapTradeRecord) => void;
  hydrateHistory: (trades: SwapTradeRecord[]) => void;
  refreshAccount: () => void;
  setPrice: (symbol: string, price: number) => void;
};

let scriptsPromise: Promise<void> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const el = document.createElement("script");
    el.src = src;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(el);
  });
}

function loadTradingViewScripts(): Promise<void> {
  if (!scriptsPromise) {
    scriptsPromise = loadScript(
      "/charting_library/charting_library.standalone.js",
    ).then(() => loadScript("/datafeeds/udf.bundle.js"));
  }
  return scriptsPromise;
}

function udfBaseUrl(): string {
  const base = MARKET_API.replace(/\/$/, "");
  return `${base}/udf`;
}

function tvLocale(locale: string): string {
  const supported = new Set([
    "en",
    "fa",
    "ar",
    "tr",
    "ru",
    "zh",
    "de",
    "fr",
    "es",
  ]);
  return supported.has(locale) ? locale : "en";
}

export const SpotTradingTerminal = forwardRef<
  SpotTerminalHandle,
  {
    symbol?: string;
    ledger: LedgerSummary | null;
    lastPrice?: number | null;
    swapHistory?: SwapTradeRecord[];
    onBalancesChanged?: (balances: LedgerSummary["balances"]) => void;
    className?: string;
  }
>(function SpotTradingTerminal(
  {
    symbol = "BTC/USDT",
    ledger,
    lastPrice,
    swapHistory = [],
    onBalancesChanged,
    className = "",
  },
  ref,
) {
  const locale = useLocale();
  const { theme } = useTheme();
  const chartTheme = useMemo(() => getChartThemeConfig(theme), [theme]);
  const containerId = useMemo(
    () => `spot-tv-${symbol.replace(/[^a-zA-Z0-9]/g, "_")}`,
    [symbol],
  );
  const widgetRef = useRef<TradingViewWidget | null>(null);
  const brokerRef = useRef<SarafyBroker | null>(null);
  const ledgerRef = useRef(ledger);
  const lastPriceRef = useRef<Record<string, number>>({});
  const onBalancesChangedRef = useRef(onBalancesChanged);
  const historyRef = useRef(swapHistory);
  const themeRef = useRef(theme);
  const saveLoadAdapter = useMemo(() => createTvSaveLoadAdapter(), []);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    ledgerRef.current = ledger;
    brokerRef.current?.refreshEquity();
  }, [ledger]);

  useEffect(() => {
    onBalancesChangedRef.current = onBalancesChanged;
  }, [onBalancesChanged]);

  useEffect(() => {
    historyRef.current = swapHistory;
    brokerRef.current?.hydrateFromSwapHistory(swapHistory);
  }, [swapHistory]);

  useEffect(() => {
    if (lastPrice != null && lastPrice > 0) {
      lastPriceRef.current[symbol] = lastPrice;
      brokerRef.current?.refreshEquity();
    }
  }, [lastPrice, symbol]);

  useImperativeHandle(
    ref,
    () => ({
      async submitMarketOrder({ side, qty, price }) {
        lastPriceRef.current[symbol] = price;
        const broker = brokerRef.current;
        if (!broker) throw new Error("Chart broker not ready");
        await broker.placeOrder({
          symbol,
          type: OrderType.Market,
          side: side === "buy" ? Side.Buy : Side.Sell,
          qty,
          currentQuotes: { ask: price, bid: price },
        });
      },
      recordSwapFill(trade) {
        brokerRef.current?.recordExternalFill(trade);
        brokerRef.current?.refreshEquity();
        void brokerRef.current?.positions().then((positions) => {
          /* positions synced via recordExternalFill path */
          void positions;
        });
      },
      hydrateHistory(trades) {
        brokerRef.current?.hydrateFromSwapHistory(trades);
      },
      refreshAccount() {
        brokerRef.current?.refreshEquity();
      },
      setPrice(sym, price) {
        lastPriceRef.current[sym] = price;
        brokerRef.current?.refreshEquity();
      },
    }),
    [symbol],
  );

  useEffect(() => {
    let cancelled = false;

    async function mount() {
      await loadTradingViewScripts();
      if (cancelled || !window.TradingView || !window.Datafeeds) return;

      const cfg = getChartThemeConfig(themeRef.current);

      widgetRef.current?.remove();
      widgetRef.current = null;
      brokerRef.current = null;

      const udf = new window.Datafeeds.UDFCompatibleDatafeed(
        udfBaseUrl(),
        10_000,
        { maxResponseLength: 300, expectedOrder: "earliestFirst" },
      );
      const datafeed = createZeroMarketDatafeed(
        udf as Parameters<typeof createZeroMarketDatafeed>[0],
        MARKET_API,
      );

      const brokerDeps = {
        getLedger: () => ledgerRef.current,
        getLastPrice: (sym: string) => lastPriceRef.current[sym] ?? null,
        marketApi: MARKET_API,
        executeMarketSwap: (payload: {
          fromAsset: "USDT" | "BTC";
          toAsset: "USDT" | "BTC";
          amount: string;
        }) => executeSwap(payload),
        onBalancesChanged: (balances: LedgerSummary["balances"]) =>
          onBalancesChangedRef.current?.(balances),
      };

      widgetRef.current = new window.TradingView.widget({
        symbol,
        interval: "15",
        container: containerId,
        library_path: "/charting_library/",
        locale: tvLocale(locale),
        theme: cfg.theme,
        autosize: true,
        datafeed,
        broker_factory: (host: unknown) => {
          const broker = new SarafyBroker(
            host as ConstructorParameters<typeof SarafyBroker>[0],
            brokerDeps,
          );
          brokerRef.current = broker;
          return broker;
        },
        broker_config: {
          configFlags: {
            supportLevel2Data: true,
            supportDOM: true,
            supportCryptoExchangeOrderTicket: true,
            supportPositions: true,
            supportOrdersHistory: true,
            supportMarketOrders: true,
            supportLimitOrders: false,
            supportStopOrders: false,
            supportStopLimitOrders: false,
            supportModifyOrder: false,
            supportPLUpdate: false,
            supportClosePosition: false,
          },
        },
        widgetbar: {
          details: true,
          watchlist: true,
          watchlist_settings: {
            default_symbols: [
              "BTC/USDT",
              "ETH/USDT",
              "SOL/USDT",
              "BNB/USDT",
              "XRP/USDT",
            ],
          },
        },
        client_id: "sarafy",
        user_id: getStoredUser()?.id ?? "public",
        save_load_adapter: saveLoadAdapter,
        enabled_features: [
          "dom_widget",
          "trading_account_manager",
          "side_toolbar_in_fullscreen_mode",
          "show_object_tree",
          "items_favoriting",
        ],
        disabled_features: [
          "use_localstorage_for_settings",
          "header_symbol_search",
          "symbol_search_hot_key",
        ],
        overrides: cfg.overrides,
        loading_screen: {
          backgroundColor: cfg.background,
          foregroundColor: cfg.foreground,
        },
      });

      widgetRef.current.onChartReady(() => {
        if (lastPrice != null && lastPrice > 0) {
          lastPriceRef.current[symbol] = lastPrice;
        }
        brokerRef.current?.hydrateFromSwapHistory(historyRef.current);
        brokerRef.current?.refreshEquity();

        void (async () => {
          try {
            const res = await fetch(
              `${MARKET_API.replace(/\/$/, "")}/broker/universe?q=${encodeURIComponent(symbol)}&limit=12&spotOnly=1`,
              { cache: "no-store" },
            );
            if (!res.ok) return;
            const json = (await res.json()) as {
              rows?: { symbol: string; price: number | null }[];
            };
            const row =
              json.rows?.find((r) => r.symbol === symbol) ?? json.rows?.[0];
            if (row?.price != null) {
              lastPriceRef.current[symbol] = row.price;
              brokerRef.current?.refreshEquity();
            }
          } catch {
            /* ignore */
          }
        })();
      });
    }

    void mount();

    return () => {
      cancelled = true;
      widgetRef.current?.remove();
      widgetRef.current = null;
      brokerRef.current = null;
    };
  }, [symbol, locale, containerId]);

  useEffect(() => {
    applyChartWidgetTheme(widgetRef.current, chartTheme);
  }, [chartTheme]);

  return (
    <div className={`overflow-hidden bg-chart ${className}`}>
      <div id={containerId} className="h-full w-full" />
    </div>
  );
});
