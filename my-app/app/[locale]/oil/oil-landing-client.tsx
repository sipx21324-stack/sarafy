"use client";

import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import { fetchTalaMarketPrices, type TalaMarketQuote } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { Droplets, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

export function OilLandingClient() {
  const t = useTranslations("oil");
  const locale = useLocale();
  const [quote, setQuote] = useState<TalaMarketQuote | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetchTalaMarketPrices();
      const wti = res.quotes.find((q) => q.symbol === "WTIUSD");
      setQuote(wti ?? null);
    } catch {
      setQuote(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 30_000);
    return () => clearInterval(id);
  }, [load]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ExchangeHeader />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <section className="rounded-3xl border border-orange-500/25 bg-gradient-to-br from-orange-500/10 via-background to-surface p-8 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-700 dark:text-orange-300">
            <Droplets className="h-3.5 w-3.5" aria-hidden />
            {t("badge")}
          </span>
          <h1 className="mt-4 text-3xl font-bold">{t("title")}</h1>
          <p className="mt-4 max-w-xl leading-8 text-muted-foreground">{t("subtitle")}</p>

          <div className="mt-8 rounded-2xl border border-border-subtle bg-surface p-6">
            <p className="text-sm text-muted-foreground">{t("livePrice")}</p>
            {loading ? (
              <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("loading")}
              </p>
            ) : quote ? (
              <>
                <p className="mt-2 text-4xl font-bold" dir="ltr">
                  ${quote.price.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground">{t("usdUnit")}</p>
                <p
                  className={`mt-3 text-sm font-medium ${quote.change24h >= 0 ? "text-emerald-600" : "text-red-500"}`}
                  dir="ltr"
                >
                  {t("change24h")}: {quote.change24h >= 0 ? "+" : ""}
                  {quote.change24h.toFixed(2)}%
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">—</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/markets/WTI-USD?assetClass=COMMODITY"
              className="inline-flex rounded-full border border-border px-6 py-2.5 text-sm font-medium hover:bg-hover"
            >
              {t("marketsLink")}
            </Link>
            <span className="inline-flex cursor-not-allowed rounded-full bg-orange-500/15 px-6 py-2.5 text-sm font-semibold text-orange-800/70 dark:text-orange-200/70">
              {t("tradeSoon")}
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
