"use client";

import { buyUsdtWithFiat, fetchFiatBuyQuote } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { notify } from "@/lib/toast";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function FiatConvertBar({
  fiatBalanceToman,
  usdtBalance,
  rateToman,
  onConverted,
}: {
  fiatBalanceToman: string;
  usdtBalance: string;
  rateToman: string;
  onConverted: (data: {
    fiatBalanceToman: string;
    balances: { USDT: string; BTC: string; TRX: string };
  }) => void;
}) {
  const t = useTranslations("spot");
  const [amount, setAmount] = useState("");
  const [quoteUsdt, setQuoteUsdt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fiatNum = parseFloat(fiatBalanceToman) || 0;
  const hasFiat = fiatNum > 0;

  useEffect(() => {
    const digits = amount.replace(/\D/g, "");
    if (!digits || !rateToman) {
      setQuoteUsdt(null);
      return;
    }
    const timer = setTimeout(() => {
      void fetchFiatBuyQuote(digits)
        .then((q) => setQuoteUsdt(q.amountUsdt))
        .catch(() => setQuoteUsdt(null));
    }, 300);
    return () => clearTimeout(timer);
  }, [amount, rateToman]);

  async function handleConvert(all = false) {
    const digits = all
      ? fiatBalanceToman.replace(/\D/g, "")
      : amount.replace(/\D/g, "");
    if (!digits || digits === "0") {
      notify.error(t("fiatAmountRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await buyUsdtWithFiat({ amountToman: digits });
      notify.success(t("fiatConvertSuccess", { usdt: res.amountUsdt }));
      setAmount("");
      setQuoteUsdt(null);
      onConverted({
        fiatBalanceToman: res.fiatBalanceToman,
        balances: res.balances,
      });
    } catch (e) {
      notify.error(e instanceof Error ? e.message : t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  function formatToman(n: string) {
    try {
      return new Intl.NumberFormat("fa-IR").format(BigInt(n));
    } catch {
      return n;
    }
  }

  return (
    <div className="border-b border-border px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="text-muted-foreground">
          <span>{t("fiatBalance")}: </span>
          <span
            className="font-medium text-emerald-600 dark:text-emerald-400"
            dir="ltr"
          >
            {formatToman(fiatBalanceToman)} {t("toman")}
          </span>
          <span className="mx-2 text-muted-foreground/40">·</span>
          <span>{t("avail")}: </span>
          <span
            className="font-medium text-cyan-600 dark:text-cyan-400"
            dir="ltr"
          >
            {parseFloat(usdtBalance || "0").toFixed(2)} USDT
          </span>
        </div>
        {!hasFiat && (
          <Link
            href="/wallet/charge"
            className="text-cyan-600 hover:underline dark:text-cyan-400"
          >
            {t("chargeFiat")}
          </Link>
        )}
      </div>

      {hasFiat && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            placeholder={t("fiatConvertPlaceholder")}
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus:border-cyan-500/40"
          />
          {quoteUsdt && (
            <span className="text-[10px] text-muted-foreground" dir="ltr">
              ≈ {quoteUsdt} USDT
            </span>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleConvert(false)}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {submitting ? t("fiatConverting") : t("fiatConvertCta")}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleConvert(true)}
            className="rounded-lg border border-border px-2.5 py-1.5 text-[10px] text-muted-foreground transition hover:bg-hover hover:text-foreground disabled:opacity-50"
          >
            {t("fiatConvertAll")}
          </button>
        </div>
      )}

      {rateToman && (
        <p className="mt-1.5 text-[10px] text-muted-foreground" dir="ltr">
          1 USDT ≈ {new Intl.NumberFormat("fa-IR").format(Number(rateToman))}{" "}
          {t("toman")}
        </p>
      )}
    </div>
  );
}
