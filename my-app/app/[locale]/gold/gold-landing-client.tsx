"use client";

import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import { GoldTradingChart } from "@/app/[locale]/gold/gold-trading-chart";
import {
  fetchTalaCatalog,
  fetchTalaMarketPrices,
  type TalaMarketQuote,
} from "@/lib/api";
import { Link } from "@/i18n/routing";
import {
  ArrowUpRight,
  Gem,
  Loader2,
  Package,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";

const GOLD_BARS = [
  { id: "gb-1", weightGram: 1, labelKey: "1g" as const },
  { id: "gb-5", weightGram: 5, labelKey: "5g" as const },
  { id: "gb-10", weightGram: 10, labelKey: "10g" as const },
  { id: "gb-50", weightGram: 50, labelKey: "50g" as const },
];

function formatPrice(n: number, locale: string, unit: "usd" | "irt") {
  if (unit === "usd") {
    return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  }
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(
    Math.round(n),
  );
}

function quoteBySymbol(quotes: TalaMarketQuote[], symbol: string) {
  return quotes.find((q) => q.symbol === symbol);
}

export function GoldLandingClient() {
  const t = useTranslations("gold");
  const locale = useLocale();
  const [quotes, setQuotes] = useState<TalaMarketQuote[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [prices] = await Promise.all([
        fetchTalaMarketPrices(),
        fetchTalaCatalog().catch(() => null),
      ]);
      setQuotes(prices.quotes);
      setUpdatedAt(prices.updatedAt);
    } catch {
      /* fallback empty */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 30_000);
    return () => clearInterval(id);
  }, [load]);

  const gold24 = quoteBySymbol(quotes, "GOLD_24_IRT") ?? quoteBySymbol(quotes, "GOLD_IRT");
  const xau = quoteBySymbol(quotes, "XAUUSD");

  const barProducts = useMemo(() => {
    const perGram = gold24?.price ?? 11_250_000;
    return GOLD_BARS.map((b) => ({
      ...b,
      totalToman: Math.round(perGram * b.weightGram * 1.02),
    }));
  }, [gold24]);

  const modes = [
    {
      icon: Wallet,
      title: t("modeWalletTitle"),
      desc: t("modeWalletDesc"),
      accent: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-300",
      href: "/wallet",
    },
    {
      icon: Package,
      title: t("modeDeliveryTitle"),
      desc: t("modeDeliveryDesc"),
      accent: "from-amber-500/15 to-amber-500/5 border-amber-500/25 text-amber-600 dark:text-amber-300",
      href: "#gold-bars",
    },
    {
      icon: TrendingUp,
      title: t("modeLeverageTitle"),
      desc: t("modeLeverageDesc"),
      accent: "from-violet-500/15 to-violet-500/5 border-violet-500/25 text-violet-600 dark:text-violet-300",
      href: "#pro-trade",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ExchangeHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <section className="rounded-3xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-background to-surface p-8 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
            <Gem className="h-3.5 w-3.5" aria-hidden />
            {t("badge")}
          </span>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{t("title")}</h1>
          <p className="mt-4 max-w-2xl leading-8 text-muted-foreground">{t("subtitle")}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/wallet"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 px-6 py-2.5 text-sm font-semibold text-accent-on"
            >
              {t("walletCta")}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/markets/XAU-USD?assetClass=COMMODITY"
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:bg-hover"
            >
              {t("marketsLink")}
            </Link>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-lg font-semibold">{t("livePrices")}</h2>
            {updatedAt && (
              <p className="text-xs text-muted-foreground">
                {t("updatedAt")}:{" "}
                <span dir="ltr">{new Date(updatedAt).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-US")}</span>
              </p>
            )}
          </div>

          {loading ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("loading")}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[gold24, xau, quoteBySymbol(quotes, "COIN_EMAMI_IRT"), quoteBySymbol(quotes, "XAGUSD")]
                .filter(Boolean)
                .map((q) => (
                  <div
                    key={q!.symbol}
                    className="rounded-2xl border border-border-subtle bg-surface p-4"
                  >
                    <p className="text-xs text-muted-foreground">{q!.label}</p>
                    <p className="mt-2 text-xl font-bold" dir="ltr">
                      {formatPrice(q!.price, locale, q!.unit)}{" "}
                      <span className="text-sm font-medium text-muted-foreground">
                        {q!.unit === "usd" ? t("usdUnit") : t("tomanUnit")}
                      </span>
                    </p>
                    <p
                      className={`mt-1 text-xs font-medium ${q!.change24h >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}
                      dir="ltr"
                    >
                      {t("change24h")}: {q!.change24h >= 0 ? "+" : ""}
                      {q!.change24h.toFixed(2)}%
                    </p>
                  </div>
                ))}
            </div>
          )}
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          {modes.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.title}
                href={m.href}
                className={`rounded-2xl border bg-gradient-to-br p-5 transition hover:opacity-90 ${m.accent}`}
              >
                <Icon className="h-6 w-6" aria-hidden />
                <h3 className="mt-3 font-semibold text-foreground">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.desc}</p>
              </Link>
            );
          })}
        </section>

        <section id="gold-bars" className="mt-12 scroll-mt-24">
          <h2 className="text-xl font-bold">{t("barSectionTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("barSectionHint")}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {barProducts.map((bar) => (
              <article
                key={bar.id}
                className="flex flex-col rounded-2xl border border-amber-500/20 bg-surface p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-2xl" aria-hidden>
                    🥇
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    {t("inStock")}
                  </span>
                </div>
                <h3 className="mt-3 font-semibold">
                  {bar.weightGram} {t("gram")}
                </h3>
                <p className="text-xs text-muted-foreground">{t("purity995")}</p>
                <p className="mt-4 text-lg font-bold text-amber-600 dark:text-amber-400" dir="ltr">
                  {formatPrice(bar.totalToman, locale, "irt")}{" "}
                  <span className="text-sm font-medium">{t("tomanUnit")}</span>
                </p>
                <button
                  type="button"
                  disabled
                  className="mt-auto pt-4 text-sm font-semibold text-muted-foreground"
                >
                  {t("barSoon")}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="pro-trade" className="mt-12 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{t("proTradeTitle")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("proTradeHint")}</p>
            </div>
            <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
              {t("proTradeSoon")}
            </span>
          </div>
          <GoldTradingChart />
        </section>
      </main>
    </div>
  );
}
