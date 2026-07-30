"use client";

import {
  clearAuthSession,
  fetchDeposits,
  fetchMe,
  fetchSarafyOverview,
  fetchCapabilities,
  getAuthToken,
  type CapabilitiesResponse,
  type CryptoDepositRow,
} from "@/lib/api";
import { Link, useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { DashboardPageHeader } from "./_components/dashboard-shell";

const serviceKeys = [
  { id: "trade", href: "/spot", accent: "from-amber-500 to-orange-600", bg: "bg-amber-500/5 border-amber-500/20" },
  { id: "wallet", href: "/wallet", accent: "from-cyan-500 to-blue-600", bg: "bg-cyan-500/5 border-cyan-500/20" },
  { id: "deposit", href: "/wallet/charge", accent: "from-emerald-500 to-teal-600", bg: "bg-emerald-500/5 border-emerald-500/20" },
  { id: "withdraw", href: "/wallet", accent: "from-violet-500 to-purple-600", bg: "bg-violet-500/5 border-violet-500/20" },
  { id: "markets", href: "/markets", accent: "from-sky-500 to-indigo-600", bg: "bg-sky-500/5 border-sky-500/20" },
  { id: "swap", href: "/spot", accent: "from-rose-500 to-pink-600", bg: "bg-rose-500/5 border-rose-500/20" },
] as const;

export function ExchangeDashboard() {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [caps, setCaps] = useState<CapabilitiesResponse | null>(null);
  const [usdtBalance, setUsdtBalance] = useState("0");
  const [deposits, setDeposits] = useState<CryptoDepositRow[]>([]);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth");
      return;
    }

    void (async () => {
      try {
        const me = await fetchMe();
        setUserName(me.fullName);
        localStorage.setItem("user", JSON.stringify(me));
        const capabilities = await fetchCapabilities("sarafy");
        setCaps(capabilities);
        const [overview, depositRows] = await Promise.all([
          fetchSarafyOverview(),
          fetchDeposits().catch(() => [] as CryptoDepositRow[]),
        ]);
        const usdt = overview.wallets.find((w) => w.asset === "USDT");
        setUsdtBalance(usdt?.balance ?? "0");
        setDeposits(depositRows.slice(0, 5));
      } catch {
        clearAuthSession();
        router.replace("/auth");
        return;
      }
      setReady(true);
    })();
  }, [router]);

  const kycStatusKey: Record<string, "kycPending" | "kycApproved" | "kycRejected"> = {
    PENDING: "kycPending",
    APPROVED: "kycApproved",
    REJECTED: "kycRejected",
  };

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  const kycStatus = caps?.kycStatus ?? "PENDING";
  const rejectionNote = caps?.rejectionNote?.trim() || null;

  return (
    <div className="flex flex-col">
      {kycStatus === "REJECTED" && rejectionNote && (
        <div className="border-b border-red-500/20 bg-red-500/10 px-4 py-3 sm:px-8">
          <p className="text-sm font-medium text-red-400">{t("kycRejectionNote")}</p>
          <p className="mt-1 text-sm leading-relaxed text-red-300/90">{rejectionNote}</p>
        </div>
      )}

      <section className="border-b border-border-subtle bg-gradient-to-l from-surface-elevated via-background to-surface-elevated px-4 py-8 sm:px-8">
        <DashboardPageHeader
          title={t("hello", { name: userName ?? t("guest") })}
          subtitle={t("overviewSubtitle")}
        />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <p className="text-sm text-muted-foreground">{t("totalValue")}</p>
              <button
                type="button"
                onClick={() => setBalanceVisible((v) => !v)}
                className="text-xs text-cyan-600 hover:underline dark:text-cyan-400"
              >
                {balanceVisible ? t("hide") : t("show")}
              </button>
            </div>
            <p className="mt-2 text-4xl font-bold text-foreground" dir="ltr">
              {balanceVisible ? `${usdtBalance} USDT` : "••••••••"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{t("spotLedger")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/wallet/charge"
              className="rounded-full bg-gradient-to-l from-amber-500 to-amber-600 px-5 py-2.5 text-sm font-semibold text-[#06080d]"
            >
              {t("deposit")}
            </Link>
            <Link
              href="/wallet"
              className="rounded-full border border-border bg-hover px-5 py-2.5 text-sm font-medium text-foreground"
            >
              {t("withdraw")}
            </Link>
            <Link
              href="/spot"
              className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-5 py-2.5 text-sm font-medium text-cyan-600 dark:text-cyan-300"
            >
              {t("trade")}
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: "USDT", value: `${usdtBalance} USDT` },
            { label: "TRX", value: "—" },
            { label: "BTC", value: t("comingSoon") },
          ].map((a) => (
            <div
              key={a.label}
              className="rounded-xl border border-border-subtle bg-surface px-4 py-3"
            >
              <p className="text-xs text-muted-foreground">{a.label}</p>
              <p className="mt-1 text-sm font-medium text-foreground" dir="ltr">
                {balanceVisible ? a.value : "••••"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {caps && (caps.granted.length > 0 || caps.pending.length > 0) && (
        <section className="border-b border-border-subtle px-4 py-6 sm:px-8">
          <h2 className="text-sm font-medium text-muted-foreground">{t("capabilities")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {caps.granted.map((g) => (
              <span
                key={g.code}
                className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-600 dark:text-emerald-300"
              >
                {g.label}
              </span>
            ))}
            {caps.pending.map((p) => (
              <span
                key={p.code}
                title={t("kycLevel", { level: p.minKycLevel })}
                className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs text-muted-foreground"
              >
                {p.label} ({t("kycLevel", { level: p.minKycLevel })})
              </span>
            ))}
          </div>
        </section>
      )}

      <main className="flex-1 px-4 py-8 sm:px-8">
        <h2 className="text-lg font-semibold text-foreground">{t("services")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("servicesSubtitle")}</p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {serviceKeys.map((s) => (
            <Link
              key={s.id}
              href={s.href}
              className={`group rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/5 ${s.bg}`}
            >
              <div
                className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${s.accent} text-white`}
              >
                <span className="text-sm font-bold">↗</span>
              </div>
              <h3 className="font-semibold text-foreground">
                {t(`service_${s.id}_title`)}
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {t(`service_${s.id}_desc`)}
              </p>
            </Link>
          ))}
        </div>

        <section className="mt-10 rounded-2xl border border-border-subtle bg-surface p-5">
          <h3 className="font-medium text-foreground">{t("activityTitle")}</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {deposits.length === 0 ? (
              <li className="text-muted-foreground">{t("noActivity")}</li>
            ) : (
              deposits.map((d) => (
                <li
                  key={d.id}
                  className="flex justify-between border-b border-border-subtle pb-3 text-muted-foreground"
                >
                  <span>{t("depositRow", { status: d.status })}</span>
                  <span dir="ltr" className="text-emerald-500 dark:text-emerald-400">
                    +{d.amount} {d.asset}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </main>
    </div>
  );
}
