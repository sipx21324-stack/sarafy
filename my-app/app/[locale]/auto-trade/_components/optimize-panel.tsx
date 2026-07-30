"use client";

import { useState } from "react";

export function OptimizePanel() {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [runs, setRuns] = useState<
    { id: number; sharpe: number; pnl: string; params: string }[]
  >([]);

  function startBomb() {
    setRunning(true);
    setProgress(0);
    setRuns([]);
    const steps = [12, 28, 45, 62, 78, 91, 100];
    let i = 0;
    const tick = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i]!);
        i++;
      } else {
        clearInterval(tick);
        setRunning(false);
        setRuns([
          { id: 1, sharpe: 1.82, pnl: "+۱۴.۲٪", params: "grid=10, gap=1%" },
          { id: 2, sharpe: 1.65, pnl: "+۱۱.۸٪", params: "grid=12, gap=0.8%" },
          { id: 3, sharpe: 1.41, pnl: "+۹.۱٪", params: "grid=8, gap=1.2%" },
        ]);
      }
    }, 400);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-l from-violet-500/10 to-transparent p-6">
        <h3 className="font-semibold text-white">بامب بهینه‌سازی</h3>
        <p className="mt-2 text-sm text-zinc-500">
          اجرای batch روی ترکیب پارامترها — مشابه QuantConnect Lean Backtest
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {["grid_levels", "grid_gap", "stop_loss"].map((p) => (
            <div key={p} className="rounded-xl bg-zinc-950/80 px-3 py-2 text-xs">
              <span className="text-zinc-500">{p}</span>
              <p className="text-white" dir="ltr">
                8–14 / 0.6–1.4% / 2–5%
              </p>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={startBomb}
          disabled={running}
          className="mt-6 rounded-full bg-violet-600 px-8 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
        >
          {running ? `در حال اجرا... ${progress}%` : "شروع بامب"}
        </button>
        {running && (
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-violet-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
      {runs.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[400px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-zinc-500">
                <th className="px-4 py-3 text-right">رتبه</th>
                <th className="px-4 py-3 text-right">Sharpe</th>
                <th className="px-4 py-3 text-right">PnL</th>
                <th className="px-4 py-3 text-right">پارامتر</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className="border-b border-white/5">
                  <td className="px-4 py-3 text-white">#{r.id}</td>
                  <td className="px-4 py-3 text-emerald-400">{r.sharpe}</td>
                  <td className="px-4 py-3 text-amber-300">{r.pnl}</td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-400" dir="ltr">
                    {r.params}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
