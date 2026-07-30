"use client";

import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import {
  createFiatDeposit,
  createFiatSandboxDeposit,
  fetchFiatWallet,
  getAuthToken,
  isUnauthorizedError,
  type FiatWalletOverview,
} from "@/lib/api";
import { Link, useRouter } from "@/i18n/routing";
import { notify } from "@/lib/toast";
import { tomanAmountInWords } from "@/lib/toman-words";
import { FlaskConical } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

type GatewayId = "ZARINPAL" | "SIBPAL" | "SIPAL" | "SANDBOX";

export function ChargeClient() {
  const t = useTranslations("charge");
  const router = useRouter();
  const [wallet, setWallet] = useState<FiatWalletOverview | null>(null);
  const [amount, setAmount] = useState("");
  const [gateway, setGateway] = useState<GatewayId>("SANDBOX");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    const data = await fetchFiatWallet();
    setWallet(data);
    if (data.sandboxEnabled) {
      setGateway("SANDBOX");
    }
  }, []);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth?next=/wallet/charge");
      return;
    }
    void (async () => {
      try {
        await load();
      } catch (err) {
        if (isUnauthorizedError(err)) {
          router.replace("/auth?next=/wallet/charge");
          return;
        }
        setLoadError(
          err instanceof Error ? err.message : t("errorGeneric"),
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [load, router, t]);

  function formatToman(n: string) {
    try {
      return new Intl.NumberFormat("fa-IR").format(BigInt(n));
    } catch {
      return n;
    }
  }

  async function handlePay() {
    const digits = amount.replace(/\D/g, "");
    if (!digits) {
      notify.error(t("amountRequired"));
      return;
    }

    if (gateway === "SANDBOX") {
      setSubmitting(true);
      try {
        const res = await createFiatSandboxDeposit({ amountToman: digits });
        router.push(
          `/wallet/charge/result?status=success&depositId=${res.deposit.id}`,
        );
      } catch (e) {
        notify.error(e instanceof Error ? e.message : t("errorGeneric"));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const enabled = wallet?.gateways.find(
      (g) => g.id.toUpperCase() === gateway,
    )?.enabled;
    if (!enabled) {
      notify.error(t("gatewayDisabled"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await createFiatDeposit({
        amountToman: digits,
        gateway,
      });
      if (res.devInstant || !res.paymentUrl) {
        router.push(
          `/wallet/charge/result?status=success&depositId=${res.deposit.id}`,
        );
        return;
      }
      window.location.href = res.paymentUrl;
    } catch (e) {
      notify.error(e instanceof Error ? e.message : t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <ExchangeHeader />
        <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          {t("loading")}
        </p>
      </div>
    );
  }

  if (loadError && !wallet) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <ExchangeHeader />
        <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-12 text-center">
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void load()
                .catch((err) => {
                  if (isUnauthorizedError(err)) {
                    router.replace("/auth?next=/wallet/charge");
                    return;
                  }
                  setLoadError(
                    err instanceof Error ? err.message : t("errorGeneric"),
                  );
                })
                .finally(() => setLoading(false));
            }}
            className="mt-4 rounded-full bg-cyan-500 px-6 py-2 text-sm font-semibold text-accent-on"
          >
            {t("retry")}
          </button>
          <Link
            href="/wallet"
            className="mt-3 text-sm text-muted-foreground hover:text-cyan-600 dark:hover:text-cyan-400"
          >
            {t("backWallet")}
          </Link>
        </div>
      </div>
    );
  }

  const sandboxSelected = gateway === "SANDBOX";
  const amountWords = tomanAmountInWords(amount);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ExchangeHeader />
      <div className="mx-auto w-full max-w-lg flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Link
            href="/wallet"
            className="text-sm text-cyan-600 hover:underline dark:text-cyan-400"
          >
            ← {t("backWallet")}
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-foreground">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        {wallet && (
          <div className="mb-6 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5">
            <p className="text-xs text-muted-foreground">{t("currentBalance")}</p>
            <p className="mt-1 text-3xl font-bold text-foreground" dir="ltr">
              {formatToman(wallet.balanceToman)}{" "}
              <span className="text-lg font-medium text-emerald-600 dark:text-emerald-300">
                {t("toman")}
              </span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground" dir="ltr">
              {wallet.account.accountNumber}
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-border bg-popover p-5 shadow-sm sm:p-6">
          <p className="text-sm font-medium text-foreground">{t("amountLabel")}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("limits", {
              min: formatToman(wallet?.limits.minToman ?? "10000"),
              max: formatToman(wallet?.limits.maxToman ?? "0"),
            })}
          </p>
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            placeholder="100000"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
            className="mt-3 w-full rounded-xl border border-border bg-background px-4 py-3 text-lg text-foreground outline-none focus:border-cyan-500/50"
          />
          {amountWords && (
            <p className="mt-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2.5 text-sm leading-relaxed text-emerald-800 dark:text-emerald-300">
              <span className="text-muted-foreground">{t("amountEquivalent")} </span>
              {amountWords}
            </p>
          )}

          <p className="mt-6 text-sm font-medium text-foreground">
            {t("gatewayLabel")}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {wallet?.sandboxEnabled && (
              <button
                type="button"
                onClick={() => setGateway("SANDBOX")}
                className={`rounded-xl border px-4 py-4 text-start transition ${
                  sandboxSelected
                    ? "border-violet-500/50 bg-violet-500/10 ring-1 ring-violet-500/30"
                    : "border-border bg-hover hover:border-violet-500/20"
                }`}
              >
                <div className="flex items-center gap-2">
                  <FlaskConical
                    className="h-4 w-4 text-violet-600 dark:text-violet-400"
                    aria-hidden
                  />
                  <p className="font-semibold text-foreground">
                    {t("sandboxLabel")}
                  </p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("sandboxDesc")}
                </p>
              </button>
            )}

            {wallet?.gateways.map((g) => {
              const id = g.id.toUpperCase() as GatewayId;
              const selected = gateway === id;
              return (
                <button
                  key={g.id}
                  type="button"
                  disabled
                  className={`rounded-xl border px-4 py-4 text-start transition cursor-not-allowed opacity-50 ${
                    selected
                      ? "border-cyan-500/50 bg-cyan-500/10 ring-1 ring-cyan-500/30"
                      : "border-border bg-hover"
                  }`}
                >
                  <p className="font-semibold text-foreground">{g.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("gatewayDisabledBadge")}
                  </p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={submitting || !sandboxSelected}
            onClick={() => void handlePay()}
            className={`mt-6 flex h-12 w-full items-center justify-center rounded-full text-sm font-semibold text-accent-on transition disabled:opacity-50 ${
              sandboxSelected
                ? "bg-gradient-to-l from-violet-500 to-fuchsia-600 hover:from-violet-400"
                : "bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-400"
            }`}
          >
            {submitting
              ? t("sandboxSimulating")
              : sandboxSelected
                ? t("sandboxCta")
                : t("payCta")}
          </button>

          <p className="mt-4 text-center text-[11px] leading-5 text-muted-foreground">
            {sandboxSelected ? t("sandboxNote") : t("secureNote")}
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {t("cryptoSoon")}{" "}
          <Link
            href="/wallet"
            className="text-cyan-600 hover:underline dark:text-cyan-500"
          >
            {t("cryptoLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
