import type { Metadata } from "next";
import { AutoTradeShell } from "../_components/auto-trade-shell";
import { StrategyDashboard } from "../_components/strategy-dashboard";

export const metadata: Metadata = {
  title: "داشبورد استراتژی | اتو ترید",
  description: "تعریف استراتژی با برامپ و اتصال API",
};

export default function DashboardPage() {
  return (
    <AutoTradeShell
      title="داشبورد استراتژی"
      subtitle="Strategy · Prompt · API"
      wide
    >
      <StrategyDashboard />
    </AutoTradeShell>
  );
}
