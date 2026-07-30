import type { Metadata } from "next";
import { MarketsOverviewClient } from "./markets-overview-client";

export const metadata: Metadata = {
  title: "Markets Overview | Sarafy",
  description: "Crypto, Forex, Commodities and Stocks market overview",
};

export default function MarketsOverviewPage() {
  return <MarketsOverviewClient />;
}
