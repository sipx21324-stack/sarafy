"use client";

import {
  executeQuickBuyUsdt,
  fetchQuickBuyUsdtQuote,
  fetchQuickBuyUsdtRate,
  type QuickBuyUsdtQuote,
  type QuickBuyUsdtRate,
} from "@/lib/api";
import { tomanAmountInWords } from "@/lib/toman-words";
import { notify } from "@/lib/toast";
import { Activity, Loader2, X, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  fiatBalanceToman?: string;
  onSuccess: () => void;
};

type EditField = "toman" | "usdt";

const RATE_POLL_MS = 12_000;

function formatToman(n: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(
      BigInt(n),
    );
  } catch {
    return n;
  }
}

function formatUsdtDisplay(value: string): string {
  const n = Number(value);
  if (!Number.isFinite(n)) return value;
  return n.toFixed(6).replace(/\.?0+$/, "");
}

function sanitizeUsdtInput(raw: string): string {
  let s = raw.replace(/[^\d.]/g, "");
  const dot = s.indexOf(".");
  if (dot !== -1) {
    s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "");
  }
  const [intPart, fracPart] = s.split(".");
  if (fracPart != null && fracPart.length > 6) {
    return `${intPart}.${fracPart.slice(0, 6)}`;
  }
  return s;
}

function LiveRateBadge({
  rate,
  loading,
  flash,
  locale,
  labels,
}: {
  rate: QuickBuyUsdtRate | null;
  loading: boolean;
  flash: boolean;
  locale: string;
  labels: {
    liveRateLabel: string;
    liveRateUpdating: string;
    tomanUnit: string;
    liveRatePerUsdt: string;
  };
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border px-3 py-2.5 transition-colors duration-500 ${
        flash
          ? "border-emerald-500/50 bg-emerald-500/10"
          : "border-amber-500/25 bg-gradient-to-r from-amber-500/8 via-background to-cyan-500/8"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            <Activity className="h-3.5 w-3.5 text-emerald-500" />
            {labels.liveRateLabel}
          </div>
        </div>
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-[10px] font-bold text-amber-600 dark:text-amber-400">
          ₮
        </div>
      </div>

      <div className="mt-2 flex items-end justify-between gap-2">
        {loading && !rate ? (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {labels.liveRateUpdating}
          </span>
        ) : rate ? (
          <div dir="ltr" className="min-w-0">
            <p
              className={`text-lg font-bold tabular-nums leading-none text-foreground transition-transform duration-300 ${
                flash ? "scale-[1.02] text-emerald-600 dark:text-emerald-400" : ""
              }`}
            >
              {formatToman(rate.rateToman, locale)}
            </p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              {labels.tomanUnit} · {labels.liveRatePerUsdt}
            </p>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
    </div>
  );
}

export function QuickBuyModal({
  open,
  onClose,
  fiatBalanceToman,
  onSuccess,
}: Props) {
  const t = useTranslations("wallet");
  const locale = useLocale();
  const [amountToman, setAmountToman] = useState("");
  const [amountUsdt, setAmountUsdt] = useState("");
  const [quote, setQuote] = useState<QuickBuyUsdtQuote | null>(null);
  const [liveRate, setLiveRate] = useState<QuickBuyUsdtRate | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [loadingRate, setLoadingRate] = useState(false);
  const [rateFlash, setRateFlash] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const lastEdited = useRef<EditField>("toman");
  const prevRateRef = useRef<string | null>(null);
  const rateTickRef = useRef(0);

  const reset = useCallback(() => {
    setAmountToman("");
    setAmountUsdt("");
    setQuote(null);
    setLiveRate(null);
    setQuoteError(null);
    setRateFlash(false);
    lastEdited.current = "toman";
    prevRateRef.current = null;
  }, []);

  const refreshQuote = useCallback(async () => {
    const field = lastEdited.current;
    const tomanDigits = amountToman.replace(/\D/g, "");
    const usdtVal = amountUsdt.trim();
    const hasToman = tomanDigits.length > 0;
    const hasUsdt = usdtVal.length > 0 && Number(usdtVal) > 0;

    if (!hasToman && !hasUsdt) {
      setQuote(null);
      setQuoteError(null);
      return;
    }

    setLoadingQuote(true);
    setQuoteError(null);
    try {
      const q =
        field === "usdt" && hasUsdt
          ? await fetchQuickBuyUsdtQuote({ amountUsdt: usdtVal })
          : hasToman
            ? await fetchQuickBuyUsdtQuote({ amountToman: tomanDigits })
            : null;

      if (!q) {
        setQuote(null);
        return;
      }

      setQuote(q);
      if (field === "toman") {
        setAmountUsdt(formatUsdtDisplay(q.amountUsdt));
      } else {
        setAmountToman(q.amountToman);
      }
    } catch (err) {
      setQuote(null);
      setQuoteError(err instanceof Error ? err.message : t("errorGeneric"));
    } finally {
      setLoadingQuote(false);
    }
  }, [amountToman, amountUsdt, t]);

  const refreshRate = useCallback(async () => {
    setLoadingRate(true);
    try {
      const r = await fetchQuickBuyUsdtRate();
      if (prevRateRef.current && prevRateRef.current !== r.rateToman) {
        setRateFlash(true);
        setTimeout(() => setRateFlash(false), 700);
        rateTickRef.current += 1;
      }
      prevRateRef.current = r.rateToman;
      setLiveRate(r);
    } catch {
      /* keep last rate */
    } finally {
      setLoadingRate(false);
    }
  }, []);

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  useEffect(() => {
    if (!open) return;
    void refreshRate();
    const id = setInterval(() => void refreshRate(), RATE_POLL_MS);
    return () => clearInterval(id);
  }, [open, refreshRate]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => void refreshQuote(), 400);
    return () => clearTimeout(timer);
  }, [amountToman, amountUsdt, open, refreshQuote]);

  useEffect(() => {
    if (!open || rateTickRef.current === 0) return;
    const hasInput =
      amountToman.replace(/\D/g, "").length > 0 ||
      (amountUsdt.trim().length > 0 && Number(amountUsdt) > 0);
    if (hasInput) void refreshQuote();
  }, [liveRate?.updatedAt, open, refreshQuote, amountToman, amountUsdt]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quote) return;
    setSubmitting(true);
    try {
      const res = await executeQuickBuyUsdt(quote.amountToman);
      notify.success(res.message);
      onClose();
      onSuccess();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  const amountWords = tomanAmountInWords(amountToman);
  const hasInput =
    amountToman.replace(/\D/g, "").length > 0 ||
    (amountUsdt.trim().length > 0 && Number(amountUsdt) > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-buy-title"
    >
      <button
        type="button"
        aria-label={t("cancel")}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        onClick={onClose}
      />

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl shadow-black/25"
      >
        <div className="relative bg-gradient-to-br from-amber-500/20 via-amber-500/5 to-cyan-500/10 px-5 pb-5 pt-6">
          <button
            type="button"
            onClick={onClose}
            className="absolute end-4 top-4 rounded-full p-1.5 text-muted-foreground transition hover:bg-background/60 hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-accent-on shadow-lg shadow-amber-500/30">
              <Zap className="h-5 w-5" />
            </span>
            <div>
              <h2 id="quick-buy-title" className="text-lg font-bold text-foreground">
                {t("quickBuyTitle")}
              </h2>
              <p className="text-xs text-muted-foreground">{t("quickBuyHint")}</p>
            </div>
          </div>

          {fiatBalanceToman && (
            <p className="mt-4 text-xs text-muted-foreground">
              {t("quickBuyBalance")}{" "}
              <span className="font-semibold text-foreground" dir="ltr">
                {formatToman(fiatBalanceToman, locale)} {t("tomanUnit")}
              </span>
            </p>
          )}
        </div>

        <div className="space-y-4 px-5 py-5">
          <div>
          <LiveRateBadge
            rate={liveRate}
            loading={loadingRate}
            flash={rateFlash}
            locale={locale}
            labels={{
              liveRateLabel: t("liveRateLabel"),
              liveRateUpdating: t("liveRateUpdating"),
              tomanUnit: t("tomanUnit"),
              liveRatePerUsdt: t("liveRatePerUsdt"),
            }}
          />
           <hr className="my-2 border-border-subtle"/>

            <label className="text-xs font-medium text-muted-foreground">
              {t("quickBuyAmount")}
            </label>
            <input
              type="text"
              inputMode="numeric"
              autoFocus
              dir="ltr"
              placeholder="100000"
              value={amountToman}
              onChange={(e) => {
                lastEdited.current = "toman";
                const v = e.target.value.replace(/[^\d]/g, "");
                setAmountToman(v);
                if (!v) setAmountUsdt("");
              }}
              className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3.5 text-xl font-semibold tabular-nums text-foreground outline-none ring-amber-500/30 transition focus:border-amber-500/50 focus:ring-2"
            />
            {amountWords && (
              <p className="mt-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
                <span className="text-muted-foreground">{t("amountEquivalent")} </span>
                {amountWords}
              </p>
            )}
          </div>

     

          <div>
            <label className="text-xs font-medium text-muted-foreground">
              {t("quickBuyUsdtAmount")}
            </label>
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              placeholder="10.5"
              value={amountUsdt}
              onChange={(e) => {
                lastEdited.current = "usdt";
                const v = sanitizeUsdtInput(e.target.value);
                setAmountUsdt(v);
                if (!v) setAmountToman("");
              }}
              className="mt-2 w-full rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3.5 text-xl font-semibold tabular-nums text-foreground outline-none ring-amber-500/30 transition focus:border-amber-500/50 focus:ring-2"
            />
          </div>

          <div className="min-h-[52px] rounded-xl border border-border-subtle bg-surface px-4 py-3">
            {loadingQuote && (
              <div className="flex min-h-[28px] items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("quickBuyLoadingQuote")}
              </div>
            )}

            {!loadingQuote && quoteError && hasInput && (
              <p className="text-center text-sm text-red-600 dark:text-red-400">
                {quoteError}
              </p>
            )}

            {!loadingQuote && quote && !quoteError && (
              <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                {t("quickBuyNetwork")}
              </p>
            )}

            {!loadingQuote && !quote && !quoteError && !hasInput && (
              <p className="flex min-h-[28px] items-center justify-center text-center text-xs text-muted-foreground">
                {t("quickBuyEnterAmount")}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !quote || loadingQuote}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 py-3.5 text-sm font-semibold text-accent-on shadow-lg shadow-amber-500/25 transition hover:from-amber-400 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("quickBuySubmitting")}
              </>
            ) : (
              t("quickBuyConfirm")
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
