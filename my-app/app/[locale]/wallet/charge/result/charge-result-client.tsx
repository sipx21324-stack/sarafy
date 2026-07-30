"use client";

import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import { fetchFiatDeposit, getAuthToken } from "@/lib/api";
import { Link, useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function ChargeResultClient() {
  const t = useTranslations("charge");
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "failed";
  const depositId = searchParams.get("depositId");
  const [deposit, setDeposit] = useState<{
    amountToman: string;
    refId: string | null;
    gatewayLabel: string;
  } | null>(null);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth");
      return;
    }
    if (!depositId || status !== "success") return;
    void (async () => {
      try {
        const d = await fetchFiatDeposit(depositId);
        setDeposit({
          amountToman: d.amountToman,
          refId: d.refId,
          gatewayLabel: d.gatewayLabel,
        });
      } catch {
        /* ignore */
      }
    })();
  }, [depositId, status, router]);

  const isSuccess = status === "success";
  const isCancelled = status === "cancelled";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ExchangeHeader />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-12 text-center">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
            isSuccess
              ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
              : isCancelled
                ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                : "bg-red-500/20 text-red-600 dark:text-red-400"
          }`}
        >
          {isSuccess ? "✓" : isCancelled ? "!" : "×"}
        </div>
        <h1 className="mt-6 text-xl font-bold text-foreground">
          {isSuccess
            ? t("resultSuccessTitle")
            : isCancelled
              ? t("resultCancelledTitle")
              : t("resultFailedTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isSuccess
            ? t("resultSuccessDesc")
            : isCancelled
              ? t("resultCancelledDesc")
              : t("resultFailedDesc")}
        </p>

        {deposit && isSuccess && (
          <div className="mt-6 w-full rounded-xl border border-border bg-popover p-4 text-sm shadow-sm">
            <p className="text-muted-foreground">{t("paidAmount")}</p>
            <p className="mt-1 text-lg font-semibold text-foreground" dir="ltr">
              {new Intl.NumberFormat("fa-IR").format(BigInt(deposit.amountToman))}{" "}
              {t("toman")}
            </p>
            {deposit.refId && (
              <p className="mt-2 text-xs text-muted-foreground" dir="ltr">
                {t("refId")}: {deposit.refId}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              {deposit.gatewayLabel}
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/wallet/charge"
            className="rounded-full border border-border px-6 py-2.5 text-sm text-foreground transition hover:bg-hover"
          >
            {t("chargeAgain")}
          </Link>
          <Link
            href="/wallet"
            className="rounded-full bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-accent-on"
          >
            {t("goWallet")}
          </Link>
        </div>
      </div>
    </div>
  );
}
