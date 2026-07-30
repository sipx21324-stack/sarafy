import type { Metadata } from "next";
import { AutoTradeShell } from "../_components/auto-trade-shell";

export const metadata: Metadata = {
  title: "سود و معاملات | اتو ترید",
  description: "جزئیات سود و لیست تریدها",
};

const summary = [
  { label: "سود امروز", value: "+۲.۴٪", sub: "≈ ۱,۲۴۰ USDT" },
  { label: "سود هفته", value: "+۸.۱٪", sub: "≈ ۴,۱۰۰ USDT" },
  { label: "سود ماه", value: "+۱۴.۲٪", sub: "≈ ۷,۲۰۰ USDT" },
  { label: "Win Rate", value: "۶۸٪", sub: "۴۲ معامله" },
];

const trades = [
  { id: "T-1038", pair: "BTC/USDT", side: "خرید", pnl: "+۱۲۴", time: "امروز ۰۹:۱۲", status: "بسته" },
  { id: "T-1037", pair: "ETH/USDT", side: "فروش", pnl: "-۴۵", time: "امروز ۰۸:۴۴", status: "بسته" },
  { id: "T-1036", pair: "BTC/USDT", side: "خرید", pnl: "+۸۹", time: "دیروز ۲۲:۰۱", status: "بسته" },
  { id: "T-1035", pair: "SOL/USDT", side: "خرید", pnl: "+۳۱", time: "دیروز ۱۸:۳۳", status: "بسته" },
  { id: "T-1034", pair: "BTC/USDT", side: "فروش", pnl: "—", time: "دیروز ۱۶:۲۰", status: "باز" },
];

export default function TradesPage() {
  return (
    <AutoTradeShell title="سود و لیست معاملات" subtitle="P&L · Trade History">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-white/10 bg-zinc-900/50 p-4"
          >
            <p className="text-xs text-zinc-500">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">{s.value}</p>
            <p className="text-xs text-zinc-600">{s.sub}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-zinc-500">
              <th className="px-4 py-3 text-right">شناسه</th>
              <th className="px-4 py-3 text-right">جفت</th>
              <th className="px-4 py-3 text-right">جهت</th>
              <th className="px-4 py-3 text-right">PnL (USDT)</th>
              <th className="px-4 py-3 text-right">زمان</th>
              <th className="px-4 py-3 text-right">وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((t) => (
              <tr key={t.id} className="border-b border-white/5">
                <td className="px-4 py-3 font-mono text-xs text-zinc-400">
                  {t.id}
                </td>
                <td className="px-4 py-3 text-white" dir="ltr">
                  {t.pair}
                </td>
                <td className="px-4 py-3">{t.side}</td>
                <td
                  className={`px-4 py-3 font-medium ${
                    t.pnl.startsWith("+")
                      ? "text-emerald-400"
                      : t.pnl.startsWith("-")
                        ? "text-rose-400"
                        : "text-zinc-500"
                  }`}
                >
                  {t.pnl}
                </td>
                <td className="px-4 py-3 text-zinc-500">{t.time}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      t.status === "باز"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AutoTradeShell>
  );
}
