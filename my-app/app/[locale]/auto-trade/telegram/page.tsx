import type { Metadata } from "next";
import { AutoTradeShell } from "../_components/auto-trade-shell";

export const metadata: Metadata = {
  title: "ربات تلگرام | اتو ترید",
  description: "هشدار سیگنال و کنترل از تلگرام",
};

export default function TelegramPage() {
  return (
    <AutoTradeShell title="اتصال ربات تلگرام" subtitle="Telegram Bot">
      <div className="mx-auto max-w-lg space-y-6">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6 text-center">
          <p className="text-sm font-bold tracking-widest text-cyan-400">TG</p>
          <p className="mt-4 font-mono text-sm text-cyan-400" dir="ltr">
            @SarafyAutoTradeBot
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            دستورات: /signals · /approve · /reject · /status
          </p>
        </div>
        <ol className="space-y-3 text-sm text-zinc-400">
          <li>۱. در تلگرام ربات را Start کنید</li>
          <li>۲. کد یکبارمصرف از داشبورد را وارد کنید</li>
          <li>۳. سیگنال‌ها و تأیید معامله از چت</li>
        </ol>
        <input
          type="text"
          placeholder="کد اتصال (نمایشی)"
          dir="ltr"
          className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-center text-white outline-none focus:border-cyan-500/40"
          readOnly
          defaultValue="SARAFY-AT-8X2K"
        />
        <button
          type="button"
          className="w-full rounded-xl bg-cyan-600 py-3 text-sm font-semibold text-white hover:bg-cyan-500"
        >
          اتصال حساب (به‌زودی)
        </button>
      </div>
    </AutoTradeShell>
  );
}
