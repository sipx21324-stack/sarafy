"use client";

import { Link } from "@/i18n/routing";
import {
  ArrowLeftRight,
  Bot,
  ChevronRight,
  LineChart,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

type ProductCard = {
  key: string;
  href?: string;
  soon?: boolean;
  icon: LucideIcon;
  gradient: string;
  glow: string;
};

const PRODUCTS: ProductCard[] = [
  {
    key: "spot",
    href: "/spot",
    icon: ArrowLeftRight,
    gradient: "from-cyan-500/20 to-blue-600/10",
    glow: "group-hover:shadow-cyan-500/20",
  },
  {
    key: "futures",
    href: "/futures",
    icon: Zap,
    gradient: "from-violet-500/20 to-purple-600/10",
    glow: "group-hover:shadow-violet-500/20",
  },
  {
    key: "prop",
    soon: true,
    icon: LineChart,
    gradient: "from-amber-500/15 to-orange-600/10",
    glow: "group-hover:shadow-amber-500/15",
  },
  {
    key: "forex",
    soon: true,
    icon: TrendingUp,
    gradient: "from-emerald-500/15 to-teal-600/10",
    glow: "group-hover:shadow-emerald-500/15",
  },
  {
    key: "dex",
    soon: true,
    icon: Wallet,
    gradient: "from-sky-500/15 to-indigo-600/10",
    glow: "group-hover:shadow-sky-500/15",
  },
  {
    key: "aiAgent",
    soon: true,
    icon: Sparkles,
    gradient: "from-fuchsia-500/20 to-pink-600/10",
    glow: "group-hover:shadow-fuchsia-500/20",
  },
];

export function HomeProductGrid() {
  const t = useTranslations("home.products");

  return (
    <section className="relative border-y border-white/5 bg-background px-4 py-14 sm:px-6 sm:py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.08),transparent_55%)]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-500/80">
              {t("eyebrow")}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              {t("title")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-500">
              {t("subtitle")}
            </p>
          </div>
          <Link
            href="/auto-trade"
            className="inline-flex items-center gap-1.5 text-sm text-cyan-400 transition hover:text-cyan-300"
          >
            <Bot className="h-4 w-4" aria-hidden />
            {t("aiCta")}
            <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => {
            const Icon = p.icon;
            const card = (
              <article
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40 p-5 transition duration-300 hover:border-white/20 hover:bg-zinc-900/70 hover:shadow-xl ${p.glow} ${
                  p.soon ? "opacity-90" : ""
                }`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${p.gradient} opacity-80`}
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-black/30">
                      <Icon className="h-5 w-5 text-white" aria-hidden />
                    </span>
                    {p.soon ? (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-400">
                        {t("soon")}
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-400">
                        {t("live")}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    {t(`${p.key}Title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-500">
                    {t(`${p.key}Desc`)}
                  </p>
                  {!p.soon && (
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-cyan-400 opacity-0 transition group-hover:opacity-100">
                      {t("open")}
                      <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                    </span>
                  )}
                </div>
              </article>
            );

            if (p.soon || !p.href) {
              return <div key={p.key}>{card}</div>;
            }
            return (
              <Link key={p.key} href={p.href} className="block">
                {card}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomeAiBanner() {
  const t = useTranslations("home.ai");

  return (
    <section className="relative overflow-hidden px-4 py-14 sm:px-6">
      <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-fuchsia-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-cyan-500/10 blur-[90px]" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/80 via-[#0a0d14] to-zinc-950/80 p-8 sm:flex-row sm:p-10 lg:p-12">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 shadow-lg shadow-fuchsia-500/20">
          <Sparkles className="h-8 w-8 text-white" aria-hidden />
        </div>
        <div className="flex-1 text-center sm:text-start">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-400/90">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-8 text-zinc-400">
            {t("subtitle")}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <Link
            href="/auto-trade"
            className="inline-flex h-11 min-w-[160px] items-center justify-center rounded-xl bg-gradient-to-l from-fuchsia-600 to-violet-600 px-6 text-sm font-semibold text-white transition hover:from-fuchsia-500 hover:to-violet-500"
          >
            {t("ctaPrimary")}
          </Link>
          <span className="text-center text-[11px] text-zinc-600 sm:text-end">
            {t("ctaSecondary")}
          </span>
        </div>
      </div>
    </section>
  );
}
