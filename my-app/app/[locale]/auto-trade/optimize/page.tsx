import type { Metadata } from "next";
import { AutoTradeShell } from "../_components/auto-trade-shell";
import { OptimizePanel } from "../_components/optimize-panel";

export const metadata: Metadata = {
  title: "بهینه‌سازی بامب | اتو ترید",
  description: "اجرای batch بهینه‌سازی پارامترها",
};

export default function OptimizePage() {
  return (
    <AutoTradeShell
      title="بهینه‌سازی استراتژی (بامب)"
      subtitle="QuantConnect-style Optimization"
      wide
    >
      <OptimizePanel />
    </AutoTradeShell>
  );
}
