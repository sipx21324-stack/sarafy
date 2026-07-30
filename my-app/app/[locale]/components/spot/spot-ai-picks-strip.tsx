"use client";

import type { AiPick, AiPickReason } from "@/lib/spot-ai-picks";
import { Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

function formatPrice(value: number | null, locale: string) {
  if (value == null) return "—";
  const digits =
    value >= 1000 ? 2 : value >= 1 ? 4 : value >= 0.01 ? 5 : 8;
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: digits,
  }).format(value);
}

function ReasonBadge({
  reason,
  label,
}: {
  reason: AiPickReason;
  label: string;
}) {
  const tone =
    reason === "momentum"
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
      : reason === "highVolume"
        ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400"
        : reason === "rebound"
          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
          : "bg-hover text-muted-foreground";

  return (
    <span className={`rounded px-1.5 py-0.5 text-[9px] font-medium ${tone}`}>
      {label}
    </span>
  );
}

export function SpotAiPicksStrip({
  picks,
  activeSymbol,
  onSelect,
  loading = false,
}: {
  picks: AiPick[];
  activeSymbol: string;
  onSelect: (symbol: string) => void;
  loading?: boolean;
}) {
  const t = useTranslations("spot.aiPicks");
  const locale = useLocale();

  const loopPicks = useMemo(() => {
    if (picks.length === 0) return [];
    const minItems = 8;
    const copies = Math.max(2, Math.ceil(minItems / picks.length));
    return Array.from({ length: copies }, () => picks).flat();
  }, [picks]);

  const reasonLabel = (reason: AiPickReason) => {
    switch (reason) {
      case "momentum":
        return t("reasonMomentum");
      case "highVolume":
        return t("reasonVolume");
      case "rebound":
        return t("reasonRebound");
      default:
        return t("reasonStable");
    }
  };

  return (
    <section
      className="overflow-hidden rounded-xl border border-border bg-popover shadow-sm"
      aria-label={t("title")}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles
            className="h-3.5 w-3.5 shrink-0 text-violet-600 dark:text-violet-400"
            aria-hidden
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground">{t("title")}</p>
            <p className="truncate text-[10px] text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>
        </div>
        <p className="hidden shrink-0 text-[9px] text-muted-foreground sm:block">
          {t("hoverHint")}
        </p>
      </div>

      {loading ? (
        <p className="px-3 py-3 text-[10px] text-muted-foreground">{t("loading")}</p>
      ) : picks.length === 0 ? (
        <p className="px-3 py-3 text-[10px] text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="spot-ai-marquee overflow-hidden py-2.5">
          <div className="spot-ai-marquee-track flex w-max gap-3 px-3">
            {loopPicks.map((pick, index) => {
              const active = pick.symbol === activeSymbol;
              const rank = (index % picks.length) + 1;
              return (
                <button
                  key={`${pick.symbol}-${index}`}
                  type="button"
                  onClick={() => onSelect(pick.symbol)}
                  className={`spot-ai-marquee-card shrink-0 w-[168px] rounded-lg border px-3 py-2 text-left transition ${
                    active
                      ? "border-violet-500/50 bg-violet-500/10 shadow-sm"
                      : "border-border bg-hover hover:border-violet-500/30 hover:bg-violet-500/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[10px] font-bold text-violet-600/80 dark:text-violet-400/80"
                          dir="ltr"
                        >
                          #{rank}
                        </span>
                        <span
                          className="text-xs font-semibold text-foreground"
                          dir="ltr"
                        >
                          {pick.base}/USDT
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[9px] text-muted-foreground">
                        {locale === "fa" ? pick.nameFa : pick.nameEn}
                      </p>
                    </div>
                    {pick.change24h != null && (
                      <span
                        className={`shrink-0 text-[10px] font-semibold tabular-nums ${
                          pick.change24h >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                        dir="ltr"
                      >
                        {pick.change24h >= 0 ? "+" : ""}
                        {pick.change24h.toFixed(2)}%
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] tabular-nums text-foreground"
                      dir="ltr"
                    >
                      {formatPrice(pick.priceUsdt, locale)}
                    </span>
                    <ReasonBadge
                      reason={pick.reason}
                      label={reasonLabel(pick.reason)}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="border-t border-border px-3 py-1.5 text-[9px] leading-relaxed text-muted-foreground">
        {t("disclaimer")}
      </p>
    </section>
  );
}
