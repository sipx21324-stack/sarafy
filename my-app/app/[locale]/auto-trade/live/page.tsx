import type { Metadata } from "next";
import { AutoTradeShell } from "../_components/auto-trade-shell";
import { LiveTradesFeed } from "../_components/live-trades-feed";
import { MockChart } from "../_components/mock-chart";

export const metadata: Metadata = {
  title: "چارت زنده | اتو ترید Sarafy",
  description: "نمایش ریل‌تایم قیمت و معاملات",
};

export default function LivePage() {
  return (
    <AutoTradeShell
      title="چارت و معاملات زنده"
      subtitle="Live Trading"
      wide
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MockChart />
        </div>
        <div>
          <h2 className="mb-3 text-sm font-medium text-zinc-400">
            تریدهای ریل‌تایم
          </h2>
          <LiveTradesFeed />
        </div>
      </div>
      <p className="mt-6 text-xs text-zinc-600">
        داده نمایشی — اتصال WebSocket به API صرافی پس از راه‌اندازی بک‌اند.
      </p>
    </AutoTradeShell>
  );
}
