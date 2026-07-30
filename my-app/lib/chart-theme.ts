import type { Theme } from "@/lib/theme";

export type ChartThemeConfig = {
  theme: "light" | "dark";
  background: string;
  foreground: string;
  overrides: Record<string, string>;
};

const CANDLE_OVERRIDES = {
  "mainSeriesProperties.candleStyle.upColor": "#10b981",
  "mainSeriesProperties.candleStyle.downColor": "#ef4444",
  "mainSeriesProperties.candleStyle.borderUpColor": "#10b981",
  "mainSeriesProperties.candleStyle.borderDownColor": "#ef4444",
  "mainSeriesProperties.candleStyle.wickUpColor": "#10b981",
  "mainSeriesProperties.candleStyle.wickDownColor": "#ef4444",
} as const;

export function getChartThemeConfig(appTheme: Theme): ChartThemeConfig {
  if (appTheme === "light") {
    return {
      theme: "light",
      background: "#ffffff",
      foreground: "#0891b2",
      overrides: {
        "paneProperties.background": "#ffffff",
        "paneProperties.backgroundType": "solid",
        ...CANDLE_OVERRIDES,
      },
    };
  }

  return {
    theme: "dark",
    background: "#06080d",
    foreground: "#22d3ee",
    overrides: {
      "paneProperties.background": "#06080d",
      "paneProperties.backgroundType": "solid",
      ...CANDLE_OVERRIDES,
    },
  };
}
