"use client";

import {
  createPayoutCard,
  deletePayoutCard,
  fetchMe,
  fetchPayoutCards,
  setDefaultPayoutCard,
  type PayoutCardRow,
} from "@/lib/api";
import { notify } from "@/lib/toast";
import { CreditCard, Loader2, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

function formatCardInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function PayoutCardsSection() {
  const t = useTranslations("dashboard");
  const [cards, setCards] = useState<PayoutCardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [holderName, setHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [label, setLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [me, res] = await Promise.all([fetchMe(), fetchPayoutCards()]);
    setFullName(me.fullName?.trim() ?? "");
    setHolderName(me.fullName?.trim() ?? "");
    setCards(res.cards);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await load();
      } catch (err) {
        notify.error(err instanceof Error ? err.message : t("payoutCardsError"));
      } finally {
        setLoading(false);
      }
    })();
  }, [load, t]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length !== 16) {
      notify.error(t("payoutCardInvalid"));
      return;
    }
    if (!holderName.trim()) {
      notify.error(t("payoutCardHolderRequired"));
      return;
    }
    setSubmitting(true);
    try {
      await createPayoutCard({
        cardNumber: digits,
        holderName: holderName.trim(),
        bankName: bankName.trim() || undefined,
        label: label.trim() || undefined,
      });
      notify.success(t("payoutCardAdded"));
      setCardNumber("");
      setBankName("");
      setLabel("");
      await load();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("payoutCardsError"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDefault(id: string) {
    setBusyId(id);
    try {
      await setDefaultPayoutCard(id);
      await load();
      notify.success(t("payoutCardDefaultSet"));
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("payoutCardsError"));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(t("payoutCardDeleteConfirm"))) return;
    setBusyId(id);
    try {
      await deletePayoutCard(id);
      await load();
      notify.success(t("payoutCardDeleted"));
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("payoutCardsError"));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">
            {t("payoutCardsTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("payoutCardsHint")}
          </p>
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">{t("loading")}</p>
      ) : (
        <>
          {cards.length > 0 && (
            <ul className="mt-6 space-y-3">
              {cards.map((card) => (
                <li
                  key={card.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3"
                >
                  <div>
                    <p className="font-mono text-sm text-foreground" dir="ltr">
                      {card.maskedNumber}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {card.holderName}
                      {card.bankName ? ` · ${card.bankName}` : ""}
                      {card.label ? ` · ${card.label}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {card.isDefault ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                        <Star className="h-3 w-3 fill-current" />
                        {t("payoutCardDefault")}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === card.id}
                        onClick={() => void handleDefault(card.id)}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-surface-elevated disabled:opacity-50"
                      >
                        {t("payoutCardSetDefault")}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === card.id}
                      onClick={() => void handleDelete(card.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                      aria-label={t("payoutCardDelete")}
                    >
                      {busyId === card.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={(e) => void handleAdd(e)} className="mt-6 space-y-4 border-t border-border-subtle pt-6">
            <p className="text-sm font-medium text-foreground">
              {t("payoutCardAddTitle")}
            </p>
            {!fullName && (
              <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                {t("payoutCardNameRequired")}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs text-muted-foreground">
                  {t("payoutCardNumber")}
                </label>
                <input
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="5022 2910 0000 0000"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 font-mono text-sm outline-none focus:border-emerald-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  {t("payoutCardHolder")}
                </label>
                <input
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-emerald-500/50"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t("payoutCardHolderHint")}
                </p>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  {t("payoutCardBank")}
                </label>
                <input
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-emerald-500/50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-muted-foreground">
                  {t("payoutCardLabel")}
                </label>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder={t("payoutCardLabelPlaceholder")}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting || !fullName}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-semibold text-accent-on disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {t("payoutCardAdd")}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
