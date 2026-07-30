"use client";

import { fetchSarafyOverview } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { SectionShell } from "./section-shell";

type Props = {
  id: string;
  userName: string | null;
  refreshKey: number;
  onFocus?: () => void;
};

export function SectionOverview({
  id,
  userName,
  refreshKey,
  onFocus,
}: Props) {
  const [usdt, setUsdt] = useState("0");
  const [trx, setTrx] = useState("0");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    void fetchSarafyOverview()
      .then((o) => {
        if (cancelled) return;
        setUsdt(o.wallets.find((w) => w.asset === "USDT")?.balance ?? "0");
        setTrx(o.wallets.find((w) => w.asset === "TRX")?.balance ?? "0");
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "خطا");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <SectionShell
      id={id}
      step={2}
      title="نمای کلی داشبورد"
      badge="پیش‌نمایش UI"
      onFocus={onFocus}
    >
      <p className="text-sm text-zinc-400">
        سلام، <span className="text-white">{userName ?? "کاربر"}</span> — این
        بلوک جایگزین هدر و کارت موجودی داشبورد اصلی می‌شود.
      </p>

      {error ? (
        <p className="mt-3 text-sm text-red-400">{error}</p>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
            <p className="text-xs text-zinc-500">USDT (ledger)</p>
            <p className="mt-1 text-2xl font-bold text-white" dir="ltr">
              {loading ? "…" : usdt}
            </p>
          </div>
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
            <p className="text-xs text-zinc-500">TRX (ledger)</p>
            <p className="mt-1 text-2xl font-bold text-white" dir="ltr">
              {loading ? "…" : trx}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-700 bg-zinc-800/30 p-4 opacity-60">
            <p className="text-xs text-zinc-500">BTC</p>
            <p className="mt-1 text-sm text-zinc-400">به‌زودی</p>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/dashboard"
          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:text-white"
        >
          مقایسه با /dashboard
        </Link>
      </div>
    </SectionShell>
  );
}
