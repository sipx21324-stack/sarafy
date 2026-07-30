"use client";

import {
  clearAuthSession,
  fetchCapabilities,
  getAuthToken,
  getStoredUser,
  type CapabilitiesResponse,
} from "@/lib/api";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import {
  ArrowLeftRight,
  Bot,
  CandlestickChart,
  FlaskConical,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";

const NAV: {
  href: string;
  labelKey: "navOverview" | "navSpot" | "navFutures" | "navWallet" | "navCharge" | "navMarkets" | "navPractice" | "navAutoTrade" | "navProfile" | "navTickets";
  icon: typeof LayoutDashboard;
  exact?: boolean;
}[] = [
  { href: "/dashboard", labelKey: "navOverview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/profile", labelKey: "navProfile", icon: Settings },
  { href: "/dashboard/tickets", labelKey: "navTickets", icon: MessageSquare },
  { href: "/spot", labelKey: "navSpot", icon: CandlestickChart },
  { href: "/futures", labelKey: "navFutures", icon: TrendingUp },
  { href: "/wallet/charge", labelKey: "navCharge", icon: Zap },
  { href: "/wallet", labelKey: "navWallet", icon: Wallet, exact: true },
  { href: "/markets/overview", labelKey: "navMarkets", icon: ArrowLeftRight },
  { href: "/practice", labelKey: "navPractice", icon: FlaskConical },
  { href: "/auto-trade", labelKey: "navAutoTrade", icon: Bot },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [caps, setCaps] = useState<CapabilitiesResponse | null>(null);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth");
      return;
    }
    setUserName(getStoredUser()?.fullName ?? null);

    void (async () => {
      try {
        const capabilities = await fetchCapabilities("sarafy");
        setCaps(capabilities);
      } catch {
        /* optional — shell still renders */
      }
      setReady(true);
    })();
  }, [router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function logout() {
    clearAuthSession();
    router.replace("/auth");
  }

  const kycStatusKey: Record<string, "kycPending" | "kycApproved" | "kycRejected"> = {
    PENDING: "kycPending",
    APPROVED: "kycApproved",
    REJECTED: "kycRejected",
  };

  if (!ready) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] w-full items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  const kycLevel = caps?.kycLevel ?? 0;
  const kycStatus = caps?.kycStatus ?? "PENDING";
  const kycLabel = t(kycStatusKey[kycStatus] ?? "kycPending");

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebar = (
    <>
      <div className="border-b border-border-subtle p-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-cyan-500 text-sm font-bold text-[#06080d]">
            S
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Sarafy Exchange</p>
            <p className="truncate text-sm font-bold text-foreground">
              {userName ?? t("guest")}
            </p>
          </div>
        </Link>
        <div className="mt-3 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2">
          <p className="text-[10px] text-muted-foreground">{t("kycLevel", { level: kycLevel })}</p>
          <p
            className={`mt-0.5 text-xs font-medium ${
              kycStatus === "APPROVED"
                ? "text-emerald-500"
                : kycStatus === "REJECTED"
                  ? "text-red-400"
                  : "text-amber-500"
            }`}
          >
            {kycLabel}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {NAV.map(({ href, labelKey, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-gradient-to-l from-amber-500/90 to-cyan-600/90 font-semibold text-[#06080d]"
                  : "text-muted-foreground hover:bg-hover hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{t(labelKey)}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 space-y-0.5 border-t border-border-subtle p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-hover hover:text-foreground"
        >
          <Home className="h-4 w-4 shrink-0" />
          {t("navHome")}
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {t("logout")}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] w-full flex-col bg-background lg:flex-row">
      <div className="flex w-full shrink-0 items-center justify-between border-b border-border-subtle bg-surface px-4 py-3 lg:hidden">
        <p className="text-sm font-bold text-foreground">{t("title")}</p>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle"
          aria-label={t("menuAria")}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <aside className="flex w-full shrink-0 flex-col border-b border-border-subtle bg-surface lg:hidden">
          {sidebar}
        </aside>
      )}

      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 flex-col border-e border-border-subtle bg-surface lg:flex xl:w-72">
        {sidebar}
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function DashboardPageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-xs text-muted-foreground">Sarafy · Dashboard</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">{title}</h1>
      {subtitle && (
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}
