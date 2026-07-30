import Link from "next/link";
import type { ReactNode } from "react";
import { ExchangeHeader } from "../components/exchange-header";

type ProductLandingProps = {
  title: string;
  subtitle: string;
  description: string;
  accent?: "amber" | "cyan" | "violet" | "emerald" | "rose";
  children?: ReactNode;
};

const accentMap = {
  amber: "from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300",
  cyan: "from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-300",
  violet: "from-violet-500/20 to-purple-500/10 border-violet-500/30 text-violet-300",
  emerald: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300",
  rose: "from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-300",
};

export function ProductLanding({
  title,
  subtitle,
  description,
  accent = "cyan",
  children,
}: ProductLandingProps) {
  const accentClass = accentMap[accent];

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <ExchangeHeader />
      <main className="exchange-grid-bg relative flex-1">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div
            className={`mb-10 rounded-2xl border bg-gradient-to-l p-8 text-center sm:p-12 ${accentClass}`}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-white">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
              </span>
              به‌زودی
            </span>
            <p className="mt-4 text-sm text-zinc-400">{subtitle}</p>
            <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
              {title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl leading-8 text-zinc-400">
              {description}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/#notify"
                className="inline-flex h-11 min-w-[180px] items-center justify-center rounded-full bg-gradient-to-l from-amber-500 to-amber-600 px-6 text-sm font-semibold text-[#06080d]"
              >
                اطلاع‌رسانی راه‌اندازی
              </Link>
              <Link
                href="/"
                className="inline-flex h-11 min-w-[180px] items-center justify-center rounded-full border border-white/15 px-6 text-sm text-white transition hover:bg-white/5"
              >
                بازگشت به صفحه اصلی
              </Link>
            </div>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
