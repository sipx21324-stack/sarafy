import type { Metadata } from "next";
import Link from "next/link";
import { AutoTradeShell } from "../_components/auto-trade-shell";

export const metadata: Metadata = {
  title: "کپی ترید | اتو ترید",
  description: "کپی معامله‌گران برتر",
};

const traders = [
  { name: "Trader_Alpha", roi: "+۳۲٪", risk: "متوسط", followers: "۱.۲k" },
  { name: "GridMaster_IR", roi: "+۲۱٪", risk: "پایین", followers: "۸۴۰" },
  { name: "QuantVault", roi: "+۴۵٪", risk: "بالا", followers: "۲.۱k" },
];

export default function CopyTradePage() {
  return (
    <AutoTradeShell title="کپی ترید" subtitle="Copy Trading">
      <p className="-mt-4 mb-8 text-sm text-zinc-500">
        معاملات معامله‌گران منتخب را با ضریب حجم دلخواه کپی کنید.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {traders.map((t) => (
          <article
            key={t.name}
            className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-lg font-bold text-[#050810]">
              {t.name[0]}
            </div>
            <h3 className="mt-3 font-semibold text-white" dir="ltr">
              {t.name}
            </h3>
            <p className="mt-1 text-2xl font-bold text-emerald-400">{t.roi}</p>
            <p className="text-xs text-zinc-500">
              ریسک {t.risk} · {t.followers} دنبال‌کننده
            </p>
            <button
              type="button"
              className="mt-4 w-full rounded-lg border border-amber-500/30 py-2 text-sm text-amber-300 hover:bg-amber-500/10"
            >
              شروع کپی
            </button>
          </article>
        ))}
      </div>
      <Link
        href="/auto-trade/subscribe"
        className="mt-8 inline-block text-sm text-amber-400 hover:underline"
      >
        کپی ترید در پلن Pro فعال است →
      </Link>
    </AutoTradeShell>
  );
}
