"use client";

import {
  fetchAdminDashboardStats,
  getStoredAdmin,
} from "@/lib/api";
import { useSupport } from "@/lib/support-context";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cardClass } from "../../components/auth-ui";

export function DashboardClient() {
  const { unreadThreads } = useSupport();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminName, setAdminName] = useState("");
  const [roleCode, setRoleCode] = useState("");
  const [stats, setStats] = useState<{
    totalUsers: number;
    sarafyUsers: number;
    pendingKyc: number;
    supportOpenThreads: number;
    supportUnreadThreads: number;
  } | null>(null);

  useEffect(() => {
    const admin = getStoredAdmin();
    if (admin) {
      setAdminName(admin.fullName);
      setRoleCode(admin.roleCode);
    }
    void (async () => {
      try {
        const data = await fetchAdminDashboardStats();
        setStats({
          totalUsers: data.totalUsers,
          sarafyUsers: data.sarafyUsers,
          pendingKyc: data.pendingKyc,
          supportOpenThreads: data.supportOpenThreads,
          supportUnreadThreads: data.supportUnreadThreads ?? unreadThreads,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "خطا در بارگذاری");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">
          سلام، {adminName || "مدیر"}
        </h1>
        {roleCode && (
          <p className="mt-1 text-sm text-muted-foreground">نقش: {roleCode}</p>
        )}
      </div>

      {loading && (
        <p className="text-sm text-muted-foreground">در حال دریافت آمار…</p>
      )}
      {error && (
        <p className="rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
      {stats && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard label="کل کاربران" value={stats.totalUsers} />
            <StatCard label="کاربران Sarafy" value={stats.sarafyUsers} />
            <StatCard label="KYC در انتظار" value={stats.pendingKyc} />
            <StatCard
              label="تیکت‌های باز"
              value={stats.supportOpenThreads}
              href="/support"
            />
            <StatCard
              label="تیکت خوانده‌نشده"
              value={stats.supportUnreadThreads}
              href="/support"
              highlight={stats.supportUnreadThreads > 0}
            />
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
  highlight,
}: {
  label: string;
  value: number;
  href?: string;
  highlight?: boolean;
}) {
  const inner = (
    <>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-1 text-2xl font-semibold tabular-nums ${
          highlight ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
        }`}
      >
        {value.toLocaleString("fa-IR")}
      </p>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`${cardClass} block transition hover:bg-hover`}>
        {inner}
      </Link>
    );
  }

  return <div className={cardClass}>{inner}</div>;
}
