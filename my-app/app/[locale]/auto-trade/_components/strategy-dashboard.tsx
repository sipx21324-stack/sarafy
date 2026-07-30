"use client";

import { useState } from "react";

export function StrategyDashboard() {
  const [prompt, setPrompt] = useState(
    `استراتژی گرید اسپات روی BTC/USDT:
- بازه قیمت: ۶۶,۰۰۰ تا ۷۲,۰۰۰
- ۱۲ سطح گرید، فاصله ۰.۸٪
- حد ضرر کل: ۳٪ سرمایه
- خروج جزئی در RSI > ۷۰`,
  );
  const [apiKey, setApiKey] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  function runAnalysis() {
    setAnalyzing(true);
    setResult(null);
    setTimeout(() => {
      setAnalyzing(false);
      setResult(
        "تحلیل انجام شد: بازار روند خنثی-صعودی. پیشنهاد: کاهش تعداد گرید به ۱۰، افزایش فاصله به ۱٪. ریسک روزانه در محدوده مجاز.",
      );
    }, 2200);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <label className="block text-sm font-medium text-zinc-300">
          برامپ استراتژی
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={12}
          className="w-full rounded-2xl border border-white/10 bg-zinc-950 px-4 py-3 text-sm leading-7 text-zinc-200 outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20"
          placeholder="استراتژی خود را به زبان طبیعی بنویسید..."
        />
        <button
          type="button"
          onClick={runAnalysis}
          disabled={analyzing}
          className="w-full rounded-xl bg-gradient-to-l from-amber-500 to-orange-600 py-3 text-sm font-semibold text-[#050810] disabled:opacity-60"
        >
          {analyzing ? "در حال تحلیل با API..." : "اجرای تحلیل (اتصال API)"}
        </button>
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5">
          <h3 className="font-semibold text-white">اتصال API</h3>
          <p className="mt-1 text-xs text-zinc-500">
            Sarafy Exchange · Binance · TradingView (webhook)
          </p>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="API Key (نمایشی)"
            dir="ltr"
            className="mt-4 w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-2.5 text-left text-sm text-white outline-none focus:border-cyan-500/40"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {["Sarafy", "Binance", "Webhook"].map((p) => (
              <span
                key={p}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-400"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-5">
          <h3 className="text-sm font-medium text-violet-300">خروجی تحلیل</h3>
          <p className="mt-3 text-sm leading-7 text-zinc-400">
            {result ??
              "پس از «اجرای تحلیل»، خلاصه ریسک، پارامترهای پیشنهادی و سازگاری با بازار اینجا نمایش داده می‌شود."}
          </p>
        </div>
        <a
          href="/auto-trade/optimize"
          className="block rounded-xl border border-amber-500/30 bg-amber-500/10 py-3 text-center text-sm font-medium text-amber-300 hover:bg-amber-500/15"
        >
          رفتن به بهینه‌سازی (بامب) →
        </a>
      </div>
    </div>
  );
}
