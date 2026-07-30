"use client";

import { useTheme } from "@/app/[locale]/_components/theme-provider";
import { getChartThemeConfig } from "@/lib/chart-theme";
import { applyChartWidgetTheme } from "@/lib/chart-widget-theme";
import { createZeroMarketDatafeed } from "@/lib/trading/zero-market-datafeed";
import { useLocale } from "next-intl";
import { useEffect, useMemo, useRef } from "react";

const MARKET_API =
  process.env.NEXT_PUBLIC_MARKET_DATA_URL ?? "/api/market";

type TradingViewWidget = {
  remove: () => void;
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

export function SpotChart({
  symbol = "BTC/USDT",
  className = "",
}: {
  symbol?: string;
  className?: string;
}) {
  const locale = useLocale();
  const { theme } = useTheme();
  const chartTheme = useMemo(() => getChartThemeConfig(theme), [theme]);
  const containerId = useMemo(
    () => `spot-chart-${symbol.replace(/[^a-zA-Z0-9]/g, "_")}`,
    [symbol],
  );
  const widgetRef = useRef<TradingViewWidget | null>(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    let cancelled = false;

    async function mount() {
      await loadTvScripts();
      if (cancelled || !window.TradingView || !window.Datafeeds) return;

      const cfg = getChartThemeConfig(themeRef.current);

      widgetRef.current?.remove();
      const udf = new window.Datafeeds.UDFCompatibleDatafeed(
        `${MARKET_API.replace(/\/$/, "")}/udf`,
        10_000,
        { maxResponseLength: 300, expectedOrder: "earliestFirst" },
      );
      const datafeed = createZeroMarketDatafeed(
        udf as Parameters<typeof createZeroMarketDatafeed>[0],
        MARKET_API,
      );

      const tvLocale = ["fa", "en", "ar", "tr", "ru", "zh"].includes(locale)
        ? locale
        : "en";

      widgetRef.current = new window.TradingView.widget({
        symbol,
        interval: "15",
        container: containerId,
        library_path: "/charting_library/",
        locale: tvLocale,
        theme: cfg.theme,
        autosize: true,
        datafeed,
        disabled_features: [
          "header_symbol_search",
          "symbol_search_hot_key",
        ],
        enabled_features: [
          "side_toolbar_in_fullscreen_mode",
          "show_object_tree",
          "items_favoriting",
        ],
        overrides: cfg.overrides,
        loading_screen: {
          backgroundColor: cfg.background,
          foregroundColor: cfg.foreground,
        },
      });
    }

    void mount();
    return () => {
      cancelled = true;
      widgetRef.current?.remove();
      widgetRef.current = null;
    };
  }, [symbol, locale, containerId]);

  useEffect(() => {
    applyChartWidgetTheme(widgetRef.current, chartTheme);
  }, [chartTheme]);

  return (
    <div className={`h-full min-h-0 bg-chart ${className}`}>
      <div id={containerId} className="h-full w-full" />
    </div>
  );
}
