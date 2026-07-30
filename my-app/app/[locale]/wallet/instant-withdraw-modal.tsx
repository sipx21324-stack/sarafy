"use client";

import {
  createFiatWithdrawal,
  fetchPayoutCards,
  type PayoutCardRow,
} from "@/lib/api";
import { Link } from "@/i18n/routing";
import { tomanAmountInWords } from "@/lib/toman-words";
import { notify } from "@/lib/toast";
import { Banknote, Loader2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  fiatBalanceToman?: string;
  onSuccess: () => void;
};

function formatToman(n: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(
      BigInt(n),
    );
  } catch {
    return n;
  }
}

export function InstantWithdrawModal({
  open,
  onClose,
  fiatBalanceToman,
  onSuccess,
}: Props) {
  const t = useTranslations("wallet");
  const locale = useLocale();
  const [cards, setCards] = useState<PayoutCardRow[]>([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [cardId, setCardId] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadCards = useCallback(async () => {
    setLoadingCards(true);
    try {
      const res = await fetchPayoutCards();
      setCards(res.cards);
      const def = res.cards.find((c) => c.isDefault) ?? res.cards[0];
      setCardId(def?.id ?? "");
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("errorGeneric"));
    } finally {
      setLoadingCards(false);
    }
  }, [t]);

  useEffect(() => {
    if (!open) return;
    setAmount("");
    void loadCards();
  }, [open, loadCards]);

  if (!open) return null;

  const digits = amount.replace(/\D/g, "");
  const amountWords =
    digits && BigInt(digits) > 0n ? tomanAmountInWords(digits) : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cardId) {
      notify.error(t("instantWithdrawNoCard"));
      return;
    }
    if (!digits || BigInt(digits) <= 0n) {
      notify.error(t("instantWithdrawAmountRequired"));
      return;
    }
    if (fiatBalanceToman && BigInt(digits) > BigInt(fiatBalanceToman)) {
      notify.error(t("instantWithdrawInsufficient"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await createFiatWithdrawal({
        cardId,
        amountToman: digits,
      });
      notify.success(res.message);
      onSuccess();
      onClose();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-label={t("cancel")}
      />
      <div className="relative z-10 w-full max-w-md rounded-t-2xl border border-border bg-surface p-5 shadow-xl sm:rounded-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {t("instantWithdrawTitle")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("instantWithdrawHint")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-elevated"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {fiatBalanceToman != null && (
          <p className="mb-4 text-sm text-muted-foreground">
            {t("instantWithdrawBalance")}{" "}
            <span className="font-semibold text-foreground" dir="ltr">
              {formatToman(fiatBalanceToman, locale)} {t("tomanUnit")}
            </span>
          </p>
        )}

        {loadingCards ? (
          <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("loading")}
          </p>
        ) : cards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">
              {t("instantWithdrawNoCards")}
            </p>
            <Link
              href="/dashboard/profile"
              onClick={onClose}
              className="mt-4 inline-flex rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
            >
              {t("instantWithdrawGoSettings")}
            </Link>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground">
                {t("instantWithdrawCard")}
              </label>
              <select
                value={cardId}
                onChange={(e) => setCardId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-emerald-500/50"
              >
                {cards.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.maskedNumber}
                    {c.label ? ` (${c.label})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground">
                {t("instantWithdrawAmount")}
              </label>
              <input
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value.replace(/[^\d]/g, ""))
                }
                inputMode="numeric"
                dir="ltr"
                placeholder="0"
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-lg font-semibold outline-none focus:border-emerald-500/50"
              />
              {amountWords && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {amountWords}
                </p>
              )}
            </div>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {t("instantWithdrawNote")}
            </p>

            <button
              type="submit"
              disabled={submitting || !digits}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-600 py-3 text-sm font-semibold text-accent-on disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? t("instantWithdrawSubmitting") : t("instantWithdrawConfirm")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
