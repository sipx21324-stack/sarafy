"use client";

import { useState } from "react";

type Signal = {
  id: string;
  pair: string;
  direction: "long" | "short";
  entry: string;
  target: string;
  stop: string;
  confidence: number;
  eta: string;
  status: "pending" | "approved" | "rejected" | "scaled";
};

const initial: Signal[] = [
  {
    id: "SIG-901",
    pair: "BTC/USDT",
    direction: "long",
    entry: "۶۸,۲۰۰",
    target: "۶۹,۸۰۰",
    stop: "۶۷,۴۰۰",
    confidence: 78,
    eta: "۲ ساعت",
    status: "pending",
  },
  {
    id: "SIG-900",
    pair: "ETH/USDT",
    direction: "short",
    entry: "۳,۴۵۰",
    target: "۳,۳۸۰",
    stop: "۳,۵۲۰",
    confidence: 65,
    eta: "۴ ساعت",
    status: "pending",
  },
];

export function SignalsPanel() {
  const [signals, setSignals] = useState(initial);

  function update(id: string, status: Signal["status"]) {
    setSignals((s) =>
      s.map((sig) => (sig.id === id ? { ...sig, status } : sig)),
    );
  }

  return (
    <div className="space-y-4">
      {signals.map((sig) => (
        <article
          key={sig.id}
          className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs text-amber-400">سیگنال آینده · {sig.id}</span>
              <h3 className="mt-1 text-lg font-semibold text-white" dir="ltr">
                {sig.pair}{" "}
                <span
                  className={
                    sig.direction === "long" ? "text-emerald-400" : "text-rose-400"
                  }
                >
                  {sig.direction === "long" ? "لانگ" : "شورت"}
                </span>
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                اعتماد {sig.confidence}% · افق {sig.eta}
              </p>
            </div>
            <StatusBadge status={sig.status} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
            <div className="rounded-lg bg-white/5 py-2">
              <p className="text-zinc-500">ورود</p>
              <p className="font-medium text-white">{sig.entry}</p>
            </div>
            <div className="rounded-lg bg-emerald-500/10 py-2">
              <p className="text-zinc-500">هدف</p>
              <p className="font-medium text-emerald-300">{sig.target}</p>
            </div>
            <div className="rounded-lg bg-rose-500/10 py-2">
              <p className="text-zinc-500">حد ضرر</p>
              <p className="font-medium text-rose-300">{sig.stop}</p>
            </div>
          </div>
          {sig.status === "pending" && (
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => update(sig.id, "approved")}
                className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
              >
                تأیید و اجرا
              </button>
              <button
                type="button"
                onClick={() => update(sig.id, "scaled")}
                className="rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-sm text-amber-200 hover:bg-amber-500/25"
              >
                تأیید + افزایش حجم
              </button>
              <button
                type="button"
                onClick={() => update(sig.id, "rejected")}
                className="rounded-full border border-rose-500/30 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
              >
                رد (فیل)
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: Signal["status"] }) {
  const map = {
    pending: ["در انتظار", "border-amber-500/30 text-amber-300"],
    approved: ["تأیید شده", "border-emerald-500/30 text-emerald-300"],
    rejected: ["رد شده", "border-rose-500/30 text-rose-300"],
    scaled: ["حجم افزایش یافت", "border-cyan-500/30 text-cyan-300"],
  } as const;
  const [label, cls] = map[status];
  return (
    <span className={`rounded-full border px-3 py-1 text-xs ${cls}`}>
      {label}
    </span>
  );
}
