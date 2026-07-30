"use client";

import {
  fetchDeposits,
  fetchWalletOverview,
  fetchWithdrawals,
  getAuthToken,
  isUnauthorizedError,
  requestWithdraw,
  type CryptoDepositRow,
  type WalletOverview,
} from "@/lib/api";
import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import { QuickBuyModal } from "@/app/[locale]/wallet/quick-buy-modal";
import { InstantWithdrawModal } from "@/app/[locale]/wallet/instant-withdraw-modal";
import { Link, useRouter } from "@/i18n/routing";
import { notify } from "@/lib/toast";
import { Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

export function WalletClient() {
  const t = useTranslations("wallet");
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [wallet, setWallet] = useState<WalletOverview | null>(null);
  const [deposits, setDeposits] = useState<CryptoDepositRow[]>([]);
  const [copied, setCopied] = useState(false);
  const [quickBuyOpen, setQuickBuyOpen] = useState(false);
  const [instantWithdrawOpen, setInstantWithdrawOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawTo, setWithdrawTo] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  const load = useCallback(async () => {
    const [w, d] = await Promise.all([
      fetchWalletOverview(),
      fetchDeposits(),
    ]);
    setWallet(w);
    setDeposits(d);
  }, []);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth");
      return;
    }
    void (async () => {
      try {
        await load();
      } catch (err) {
        if (isUnauthorizedError(err)) {
          router.replace("/auth?next=/wallet");
          return;
        }
        notify.error(err instanceof Error ? err.message : t("errorGeneric"));
      }
      setReady(true);
    })();
  }, [load, router, t]);

  async function copyAddress() {
    const address = wallet?.deposit?.address;
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      notify.success(t("addressCopied"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.error(t("errorGeneric"));
    }
  }

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setWithdrawing(true);
    try {
      const res = await requestWithdraw({
        asset: "USDT",
        toAddress: withdrawTo.trim(),
        amount: withdrawAmount.trim(),
      });
      notify.success(res.message);
      setWithdrawOpen(false);
      setWithdrawTo("");
      setWithdrawAmount("");
      await load();
      await fetchWithdrawals();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("errorGeneric"));
    } finally {
      setWithdrawing(false);
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <ExchangeHeader />
        <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          {t("loading")}
        </p>
      </div>
    );
  }

  const usdt = wallet?.balances.find((b) => b.asset === "USDT");
  const fiat = wallet?.fiat;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ExchangeHeader />

      <QuickBuyModal
        open={quickBuyOpen}
        onClose={() => setQuickBuyOpen(false)}
        fiatBalanceToman={fiat?.balanceToman}
        onSuccess={() => void load()}
      />

      <InstantWithdrawModal
        open={instantWithdrawOpen}
        onClose={() => setInstantWithdrawOpen(false)}
        fiatBalanceToman={fiat?.balanceToman}
        onSuccess={() => void load()}
      />

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-foreground">{t("title")}</h1>
          <Link
            href="/dashboard"
            className="text-sm text-cyan-600 hover:underline dark:text-cyan-400"
          >
            ← {t("backDashboard")}
          </Link>
        </div>

        <section className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 to-surface-elevated p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm text-muted-foreground">{t("fiatBalance")}</h2>
              <p className="mt-2 text-3xl font-bold text-foreground" dir="ltr">
                {fiat?.balanceToman
                  ? new Intl.NumberFormat("fa-IR").format(
                      BigInt(fiat.balanceToman),
                    )
                  : "0"}{" "}
                <span className="text-lg font-medium text-emerald-600 dark:text-emerald-300">
                  {t("tomanUnit")}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setInstantWithdrawOpen(true)}
                className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                {t("instantWithdrawCta")}
              </button>
              <Link
                href="/wallet/charge"
                className="inline-flex items-center rounded-full bg-gradient-to-l from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-semibold text-accent-on transition hover:from-emerald-400"
              >
                {t("chargeCta")}
              </Link>
            </div>
          </div>
        </section>

        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {t("cryptoSection")}
        </p>

        <section className="rounded-2xl border border-border bg-popover p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm text-muted-foreground">{t("balanceUsdt")}</h2>
              <p className="mt-2 text-3xl font-bold text-foreground" dir="ltr">
                {usdt?.available ?? "0"} USDT
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuickBuyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 px-5 py-2.5 text-sm font-semibold text-accent-on shadow-md shadow-amber-500/20 transition hover:from-amber-400"
            >
              <Zap className="h-4 w-4" />
              {t("quickBuyCta")}
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-cyan-500/25 bg-cyan-500/5 p-5 shadow-sm">
          <h2 className="font-medium text-foreground">{t("depositTitle")}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{t("depositHint")}</p>
          {wallet?.deposit?.address ? (
            <div className="mt-4">
              <p className="text-xs text-muted-foreground">{t("networkTron")}</p>
              <div className="mt-2 flex flex-wrap items-stretch gap-2">
                <code
                  className="min-w-0 flex-1 break-all rounded-lg border border-border bg-background p-3 text-sm text-cyan-700 dark:text-cyan-300"
                  dir="ltr"
                >
                  {wallet.deposit.address}
                </code>
                <button
                  type="button"
                  onClick={() => void copyAddress()}
                  className="shrink-0 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-700 transition hover:bg-cyan-500/20 dark:text-cyan-300"
                >
                  {copied ? t("copied") : t("copyAddress")}
                </button>
              </div>
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300/90">
                {wallet.deposit.note}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">{t("loading")}</p>
          )}
        </section>

        {withdrawOpen ? (
          <form
            onSubmit={(e) => void handleWithdraw(e)}
            className="space-y-3 rounded-2xl border border-border bg-popover p-5 shadow-sm"
          >
            <h2 className="font-medium text-foreground">{t("withdrawTitle")}</h2>
            <label className="block text-xs text-muted-foreground">
              {t("withdrawAddress")}
              <input
                value={withdrawTo}
                onChange={(e) => setWithdrawTo(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-cyan-500/50"
                dir="ltr"
                placeholder="T..."
                required
              />
            </label>
            <label className="block text-xs text-muted-foreground">
              {t("withdrawAmount")}
              <input
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-cyan-500/50"
                dir="ltr"
                placeholder="10"
                required
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={withdrawing}
                className="rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-accent-on disabled:opacity-50"
              >
                {withdrawing ? t("sending") : t("confirmWithdraw")}
              </button>
              <button
                type="button"
                onClick={() => setWithdrawOpen(false)}
                className="rounded-full border border-border px-4 py-2 text-sm text-foreground transition hover:bg-hover"
              >
                {t("cancel")}
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setWithdrawOpen(true)}
            className="w-full rounded-2xl border border-border bg-popover py-3 text-sm font-medium text-foreground shadow-sm transition hover:border-amber-500/30 hover:bg-hover"
          >
            {t("withdrawTitle")} (USDT TRC20)
          </button>
        )}

        <section className="rounded-2xl border border-border bg-popover p-5 shadow-sm">
          <h2 className="font-medium text-foreground">{t("depositsHistory")}</h2>
          {deposits.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">{t("noDeposits")}</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {deposits.map((d) => (
                <li
                  key={d.id}
                  className="flex justify-between border-b border-border-subtle pb-2"
                >
                  <span className="text-muted-foreground">
                    {d.status} ({d.confirmations}/{d.requiredConfirmations})
                  </span>
                  <span
                    dir="ltr"
                    className="text-emerald-600 dark:text-emerald-400"
                  >
                    +{d.amount} {d.asset}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface-elevated p-5 opacity-90">
          <div className="flex items-center justify-between">
            <span className="font-medium text-foreground">BTC</span>
            <span className="rounded-full bg-hover px-2 py-0.5 text-xs text-muted-foreground">
              {t("comingSoon")}
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{t("btcSoon")}</p>
        </section>
      </main>
    </div>
  );
}
