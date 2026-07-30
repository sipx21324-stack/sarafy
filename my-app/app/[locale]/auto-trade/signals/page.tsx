import type { Metadata } from "next";
import { AutoTradeShell } from "../_components/auto-trade-shell";
import { SignalsPanel } from "../_components/signals-panel";

export const metadata: Metadata = {
  title: "سیگنال‌های آینده | اتو ترید",
  description: "تأیید، افزایش حجم یا رد سیگنال",
};

export default function SignalsPage() {
  return (
    <AutoTradeShell
      title="سیگنال‌های آینده"
      subtitle="تأیید · افزایش حجم · رد"
    >
      <p className="-mt-4 mb-6 text-sm text-zinc-500">
        سیگنال‌های پیش‌بینی‌شده با هشدار push و تلگرام — قبل از اجرا نیاز به
        تأیید شما دارند.
      </p>
      <SignalsPanel />
    </AutoTradeShell>
  );
}
