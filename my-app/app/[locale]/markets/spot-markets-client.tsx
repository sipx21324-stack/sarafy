"use client";

import { fetchSpotMarkets, type SpotMarket } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function SpotMarketsClient() {
  const t = useTranslations("markets");
  const [markets, setMarkets] = useState<SpotMarket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetchSpotMarkets();
        setMarkets(res.markets);
      } catch {
        setMarkets([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-white/5 px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <Link href="/" className="text-sm text-cyan-400 hover:underline">
            ← {t("backHome")}
          </Link>
          <h1 className="mt-4 text-2xl font-bold">{t("title")}</h1>
          <p className="mt-2 text-sm text-zinc-400">{t("subtitle")}</p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {loading ? (
          <p className="text-sm text-zinc-500">{t("loading")}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {markets.map((m) => (
              <article
                key={m.id}
                className={`rounded-2xl border p-5 ${
                  m.status === "active"
                    ? "border-cyan-500/30 bg-cyan-500/5"
                    : "border-zinc-700 bg-zinc-900/30 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold" dir="ltr">
                    {m.base}
                  </span>
                  {m.status === "coming_soon" ? (
                    <span className="rounded-full bg-zinc-700 px-2 py-0.5 text-xs">
                      {t("comingSoon")}
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
                      {t("active")}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-zinc-500">{m.network ?? "—"}</p>
                <p className="mt-3 text-sm text-zinc-400">{m.description}</p>
                <dl className="mt-4 space-y-1 text-xs text-zinc-500">
                  <div className="flex justify-between">
                    <dt>{t("deposit")}</dt>
                    <dd>{m.depositEnabled ? t("yes") : t("no")}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>{t("withdraw")}</dt>
                    <dd>{m.withdrawEnabled ? t("yes") : t("no")}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-2">
                  {m.status === "active" && m.base === "USDT" && (
                    <>
                      <Link
                        href="/spot"
                        className="inline-block rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-[#06080d]"
                      >
                        {t("tradeSpot")}
                      </Link>
                      <Link
                        href="/wallet"
                        className="inline-block rounded-full border border-cyan-500/40 px-4 py-2 text-xs text-cyan-300"
                      >
                        {t("openWallet")}
                      </Link>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-zinc-600">{t("tronNote")}</p>
      </main>
    </div>
  );
}
