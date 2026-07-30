import type { Metadata } from "next";
import { SibWalletLanding } from "./sib-wallet-landing";

export const metadata: Metadata = {
  title: "سیب ولت | کیف پول امن چندزنجیره‌ای — Sarafy",
  description:
    "کیف پول سیب ولت — نگهداری، مبادله و Web3 با امنیت سطح Trust Wallet. به‌زودی برای iOS و Android.",
};

export default function SibWalletPage() {
  return <SibWalletLanding />;
}
