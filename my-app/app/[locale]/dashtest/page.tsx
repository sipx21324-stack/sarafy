import type { Metadata } from "next";
import { DashTestClient } from "./dash-test-client";

export const metadata: Metadata = {
  title: "Dash Test | Sarafy Dev",
  description: "صفحه توسعه — بازنویسی مرحله‌ای داشبورد",
  robots: { index: false, follow: false },
};

export default function DashTestPage() {
  return <DashTestClient />;
}
