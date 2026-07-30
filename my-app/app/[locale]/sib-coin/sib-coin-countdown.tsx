"use client";

import { useEffect, useState } from "react";
import { SIB_COIN_LAUNCH_ISO } from "./sib-coin-constants";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  live: boolean;
};

function calcLeft(target: number): TimeLeft {
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, live: true };
  }
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
    live: false,
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toFa(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

export function SibCoinCountdown() {
  const target = new Date(SIB_COIN_LAUNCH_ISO).getTime();
  const [left, setLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setLeft(calcLeft(target));
    const id = setInterval(() => setLeft(calcLeft(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!left) {
    return (
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-xl bg-white/5 sm:h-20"
          />
        ))}
      </div>
    );
  }

  if (left.live) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-6 py-5 text-center">
        <p className="text-lg font-bold text-emerald-300">عرضه آغاز شد</p>
        <p className="mt-1 text-sm text-emerald-200/80">
          SIB در اسپات Sarafy قابل معامله است
        </p>
      </div>
    );
  }

  const units = [
    { label: "روز", value: left.days },
    { label: "ساعت", value: left.hours },
    { label: "دقیقه", value: left.minutes },
    { label: "ثانیه", value: left.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-xl border border-rose-500/25 bg-[#0a0c14]/80 px-2 py-3 text-center backdrop-blur sm:py-4"
        >
          <p
            className="text-2xl font-bold tabular-nums text-white sm:text-3xl"
            dir="ltr"
          >
            {pad(u.value)}
          </p>
          <p className="mt-1 text-[10px] text-rose-300/90 sm:text-xs">
            {u.label}
          </p>
          <p className="sr-only">{toFa(u.value)}</p>
        </div>
      ))}
    </div>
  );
}
