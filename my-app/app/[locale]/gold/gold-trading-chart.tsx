"use client";

import { useTheme } from "@/app/[locale]/_components/theme-provider";
import { useEffect, useRef } from "react";

export function GoldTradingChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.replaceChildren();
    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "100%";
    widget.style.width = "100%";
    el.appendChild(widget);

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: "OANDA:XAUUSD",
      interval: "60",
      timezone: "Asia/Tehran",
      theme: theme === "light" ? "light" : "dark",
      style: "1",
      locale: "en",
      allow_symbol_change: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      calendar: false,
      support_host: "https://www.tradingview.com",
    });
    el.appendChild(script);

    return () => {
      el.replaceChildren();
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container h-[420px] w-full overflow-hidden rounded-xl border border-border bg-chart sm:h-[480px]"
    />
  );
}
