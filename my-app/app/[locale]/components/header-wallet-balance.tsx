"use client";

import { fetchSarafyOverview, getAuthToken } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function HeaderWalletBalance() {
  const t = useTranslations("header");
  const [mounted, setMounted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [usdtBalance, setUsdtBalance] = useState<string | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    setLoggedIn(!!token);
    setMounted(true);
    if (!token) return;

    let cancelled = false;
    setLoading(true);
    void fetchSarafyOverview()
      .then((overview) => {
        if (cancelled) return;
        const usdt = overview.wallets.find((w) => w.asset === "USDT");
        setUsdtBalance(usdt?.balance ?? "0");
      })
      .catch(() => {
        if (!cancelled) setUsdtBalance(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!mounted || !loggedIn) return null;

  const display =
    loading ? "…" : usdtBalance != null ? `${usdtBalance} USDT` : "—";

  return (
    <Link
      href="/wallet"
      className="hidden items-center gap-2 rounded-lg border border-border-subtle bg-hover px-3 py-1.5 text-sm transition hover:border-cyan-500/30 hover:bg-cyan-500/5 sm:inline-flex"
      aria-label={t("walletBalanceAria")}
    >
      <Wallet className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden />
      <span className="text-xs text-muted-foreground">{t("walletBalance")}</span>
      <span className="font-semibold text-foreground" dir="ltr">
        {display}
      </span>
    </Link>
  );
}
