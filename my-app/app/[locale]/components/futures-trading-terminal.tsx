"use client";

import { useTheme } from "@/app/[locale]/_components/theme-provider";
import { getStoredUser } from "@/lib/api";
import { getChartThemeConfig } from "@/lib/chart-theme";
import { applyChartWidgetTheme } from "@/lib/chart-widget-theme";
import { SarafyFuturesBroker, createPaperFuturesBroker, type FuturesPaperSnapshot } from "@/lib/trading/sarafy-futures-broker";
import { OrderType, Side } from "@/lib/trading/tv-constants";
import { createTvSaveLoadAdapter } from "@/lib/trading/tv-save-load-adapter";
import { createZeroMarketDatafeed } from "@/lib/trading/zero-market-datafeed";
import { useLocale } from "next-intl";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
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

declare global {
  interface Window {
    TradingView?: {
      widget: new (options: Record<string, unknown>) => TradingViewWidget;
    };
    Datafeeds?: {
      UDFCompatibleDatafeed: new (
        url: string,
        freq?: number,
        opts?: { maxResponseLength: number; expectedOrder: string },
      ) => Record<string, unknown>;
    };
  }
}

export type FuturesTerminalHandle = {
  setLeverage: (lev: number) => void;
  refreshAccount: () => void;
  resetPaper: () => void;
  getMargin: () => number;
  getAccountSnapshot: () => FuturesPaperSnapshot;
  submitMarketOrder: (params: {
    side: "long" | "short";
    qty: number;
    price: number;
  }) => Promise<void>;
  closePosition: (symbol: string) => Promise<void>;
};

const EMPTY_SNAPSHOT: FuturesPaperSnapshot = {
  marginUsdt: 0,
  equityUsdt: 0,
  unrealizedPl: 0,
  positions: [],
  orderHistory: [],
  executions: [],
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

function loadTvScripts() {
  if (!scriptsPromise) {
    scriptsPromise = loadScript(
      "/charting_library/charting_library.standalone.js",
    ).then(() => loadScript("/datafeeds/udf.bundle.js"));
  }
  return scriptsPromise;
}

export const FuturesTradingTerminal = forwardRef<
  FuturesTerminalHandle,
  {
    symbol?: string;
    leverage?: number;
    lastPrice?: number | null;
    demoAccountId?: string;
    onMarginChanged?: (margin: number) => void;
    className?: string;
  }
>(function FuturesTradingTerminal(
  {
    symbol = "BTC/USDT",
    leverage = 10,
    lastPrice,
    demoAccountId,
    onMarginChanged,
    className = "",
  },
  ref,
) {
  const locale = useLocale();
  const { theme } = useTheme();
  const chartTheme = useMemo(() => getChartThemeConfig(theme), [theme]);
  const containerId = useMemo(
    () => `fut-tv-${symbol.replace(/[^a-zA-Z0-9]/g, "_")}`,
    [symbol],
  );
  const widgetRef = useRef<TradingViewWidget | null>(null);
  const brokerRef = useRef<SarafyFuturesBroker | null>(null);
  const paperBrokerRef = useRef<SarafyFuturesBroker | null>(null);
  const demoAccountIdRef = useRef(demoAccountId);
  const leverageRef = useRef(leverage);
  const lastPriceRef = useRef<Record<string, number>>({});
  const onMarginChangedRef = useRef(onMarginChanged);
  const themeRef = useRef(theme);
  const saveLoadAdapter = useMemo(() => createTvSaveLoadAdapter(), []);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    leverageRef.current = leverage;
  }, [leverage]);

  useEffect(() => {
    onMarginChangedRef.current = onMarginChanged;
  }, [onMarginChanged]);

  useEffect(() => {
    demoAccountIdRef.current = demoAccountId;
  }, [demoAccountId]);

  function paperUserId(): string {
    const id = demoAccountIdRef.current;
    return id ? `demo-${id}` : (getStoredUser()?.id ?? "public");
  }

  useLayoutEffect(() => {
    paperBrokerRef.current = createPaperFuturesBroker({
      userId: paperUserId(),
      getLeverage: () => leverageRef.current,
      getLastPrice: (sym) => lastPriceRef.current[sym] ?? null,
      marketApi: MARKET_API,
      onStateChanged: () =>
        onMarginChangedRef.current?.(
          paperBrokerRef.current?.getMarginUsdt() ?? 0,
        ),
    });
    onMarginChangedRef.current?.(paperBrokerRef.current.getMarginUsdt());
  }, [demoAccountId]);

  useEffect(() => {
    if (lastPrice != null && lastPrice > 0) {
      lastPriceRef.current[symbol] = lastPrice;
      paperBrokerRef.current?.refreshEquity();
      brokerRef.current?.refreshEquity();
      void (brokerRef.current ?? paperBrokerRef.current)?.pushChartState();
    }
  }, [lastPrice, symbol]);

  useImperativeHandle(ref, () => ({
    setLeverage(lev) {
      leverageRef.current = lev;
    },
    refreshAccount() {
      paperBrokerRef.current?.refreshEquity();
      brokerRef.current?.refreshEquity();
    },
    resetPaper() {
      const broker = brokerRef.current ?? paperBrokerRef.current;
      if (broker) {
        broker.resetPaperAccount();
      }
      onMarginChangedRef.current?.(broker?.getMarginUsdt() ?? 0);
    },
    getMargin() {
      return (
        paperBrokerRef.current?.getMarginUsdt() ??
        brokerRef.current?.getMarginUsdt() ??
        0
      );
    },
    getAccountSnapshot() {
      return paperBrokerRef.current?.getPaperSnapshot() ?? EMPTY_SNAPSHOT;
    },
    async submitMarketOrder({ side, qty, price }) {
      lastPriceRef.current[symbol] = price;
      const broker = brokerRef.current ?? paperBrokerRef.current;
      if (!broker) throw new Error("Broker not ready");
      await broker.placeOrder({
        symbol,
        type: OrderType.Market,
        side: side === "long" ? Side.Buy : Side.Sell,
        qty,
        currentQuotes: { ask: price, bid: price },
      });
      onMarginChangedRef.current?.(broker.getMarginUsdt());
    },
    async closePosition(targetSymbol) {
      const broker = brokerRef.current ?? paperBrokerRef.current;
      if (!broker) throw new Error("Broker not ready");
      await broker.closePosition(targetSymbol);
      onMarginChangedRef.current?.(broker.getMarginUsdt());
    },
  }));

  useEffect(() => {
    let cancelled = false;

    async function mount() {
      await loadTvScripts();
      if (cancelled || !window.TradingView || !window.Datafeeds) return;

      const cfg = getChartThemeConfig(themeRef.current);

      widgetRef.current?.remove();
      brokerRef.current = null;

      const udf = new window.Datafeeds.UDFCompatibleDatafeed(
        `${MARKET_API.replace(/\/$/, "")}/udf`,
        10_000,
        { maxResponseLength: 300, expectedOrder: "earliestFirst" },
      );
      const datafeed = createZeroMarketDatafeed(
        udf as Parameters<typeof createZeroMarketDatafeed>[0],
        MARKET_API,
      );

      const userId = demoAccountId
        ? `demo-${demoAccountId}`
        : (getStoredUser()?.id ?? "public");

      widgetRef.current = new window.TradingView.widget({
        symbol,
        interval: "15",
        container: containerId,
        library_path: "/charting_library/",
        locale: ["fa", "en", "ar", "tr", "ru", "zh"].includes(locale)
          ? locale
          : "en",
        theme: cfg.theme,
        autosize: true,
        datafeed,
        broker_factory: (host: unknown) => {
          const tvHost = host as ConstructorParameters<typeof SarafyFuturesBroker>[0];
          const deps = {
            userId,
            getLeverage: () => leverageRef.current,
            getLastPrice: (sym) => lastPriceRef.current[sym] ?? null,
            marketApi: MARKET_API,
            onStateChanged: () =>
              onMarginChangedRef.current?.(
                brokerRef.current?.getMarginUsdt() ?? 0,
              ),
          };

          const paper = paperBrokerRef.current;
          if (paper) {
            paper.attachHost(tvHost);
            brokerRef.current = paper;
            void paper.pushFullChartState();
            return paper;
          }

          const broker = new SarafyFuturesBroker(tvHost, deps);
          brokerRef.current = broker;
          paperBrokerRef.current = broker;
          void broker.pushFullChartState();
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
            supportPLUpdate: true,
            supportClosePosition: true,
            supportPositionNetting: true,
            supportPositionBrackets: false,
            supportIndividualPositionBrackets: true,
            supportCloseIndividualPosition: true,
            supportExecutions: true,
            supportCryptoBrackets: true,
            supportStopOrders: true,
          },
        },
        widgetbar: {
          details: true,
          watchlist: true,
          watchlist_settings: {
            default_symbols: ["BTC/USDT", "ETH/USDT", "SOL/USDT"],
          },
        },
        client_id: "sarafy-futures",
        user_id: userId,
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
        trading_customization: {
          position: {},
          order: {},
        },
        loading_screen: {
          backgroundColor: cfg.background,
          foregroundColor: cfg.foreground,
        },
      });

      widgetRef.current.onChartReady(() => {
        if (lastPrice != null && lastPrice > 0) {
          lastPriceRef.current[symbol] = lastPrice;
        }
        void (brokerRef.current ?? paperBrokerRef.current)?.pushFullChartState();
        onMarginChangedRef.current?.(
          (brokerRef.current ?? paperBrokerRef.current)?.getMarginUsdt() ?? 0,
        );
      });
    }

    void mount();
    return () => {
      cancelled = true;
      widgetRef.current?.remove();
      brokerRef.current = null;
    };
  }, [symbol, locale, containerId, demoAccountId]);

  useEffect(() => {
    applyChartWidgetTheme(widgetRef.current, chartTheme);
  }, [chartTheme]);

  return (
    <div className={`overflow-hidden bg-chart ${className}`}>
      <div id={containerId} className="h-full w-full" />
    </div>
  );
});
