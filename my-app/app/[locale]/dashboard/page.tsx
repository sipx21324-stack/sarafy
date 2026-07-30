import type { Metadata } from "next";
import { ExchangeDashboard } from "./exchange-dashboard";

export const metadata: Metadata = {
  title: "داشبورد | صرافی Sarafy",
  description: "داشبورد معاملاتی صرافی Sarafy",
};

export default function DashboardPage() {
  return <ExchangeDashboard />;
}
