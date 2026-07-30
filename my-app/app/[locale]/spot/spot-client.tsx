"use client";

import { SpotTradingDesk } from "@/app/[locale]/components/spot/spot-trading-desk";
import {
  clearAuthSession,
  fetchFiatBuyRate,
  fetchFiatWallet,
  fetchLedger,
  fetchSwapHistory,
  getAuthToken,
  type LedgerSummary,
} from "@/lib/api";
import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import { Link, useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

export function SpotClient() {
  const t = useTranslations("spot");
  const router = useRouter();
  const [ledger, setLedger] = useState<LedgerSummary | null>(null);
  const [fiatBalanceToman, setFiatBalanceToman] = useState("0");
  const [usdtRateToman, setUsdtRateToman] = useState("");
  const [history, setHistory] = useState<
    Awaited<ReturnType<typeof fetchSwapHistory>>
  >([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);

  const load = useCallback(async () => {
    const [l, h, fiat, rate] = await Promise.all([
      fetchLedger(),
      fetchSwapHistory(),
      fetchFiatWallet().catch(() => null),
      fetchFiatBuyRate().catch(() => null),
    ]);
    setLedger(l);
    setHistory(h);
    if (fiat) setFiatBalanceToman(fiat.balanceToman);
    if (rate) setUsdtRateToman(rate.rateToman);
  }, []);

  const refreshHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const h = await fetchSwapHistory();
      setHistory(h);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const handleBalancesChanged = useCallback(
    (balances: LedgerSummary["balances"]) => {
      setLedger((prev) =>
        prev ? { ...prev, balances } : { balances, recent: [] },
      );
      void refreshHistory();
    },
    [refreshHistory],
  );

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth?next=/spot");
      return;
    }
    void (async () => {
      try {
        await load();
      } catch {
        clearAuthSession();
        router.replace("/auth?next=/spot");
        return;
      }
      setLoading(false);
    })();
  }, [load, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <ExchangeHeader />
        <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          {t("loading")}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ExchangeHeader />

      <div className="flex min-h-0 flex-1 flex-col px-3 py-4 sm:px-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold text-foreground">{t("title")}</h1>
            <p className="text-xs text-muted-foreground">{t("subtitle")}</p>
          </div>
          <Link
            href="/wallet"
            className="shrink-0 text-xs text-cyan-600 hover:underline dark:text-cyan-400"
          >
            {t("goWallet")}
          </Link>
        </div>

        <SpotTradingDesk
          ledger={ledger}
          fiatBalanceToman={fiatBalanceToman}
          usdtRateToman={usdtRateToman}
          swapHistory={history}
          historyLoading={historyLoading}
          onBalancesChanged={handleBalancesChanged}
          onFiatChanged={setFiatBalanceToman}
          onHistoryRefresh={() => void refreshHistory()}
        />
      </div>
    </div>
  );
}
