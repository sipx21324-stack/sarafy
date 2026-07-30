"use client";

import { Link, useRouter } from "@/i18n/routing";
import {
  clearAuthSession,
  fetchCapabilities,
  fetchDeposits,
  fetchMe,
  fetchWithdrawals,
  getAuthToken,
  getStoredUser,
  type CapabilitiesResponse,
} from "@/lib/api";
import { useCallback, useEffect, useState } from "react";
import { SectionAuth } from "./sections/section-auth";
import { SectionOverview } from "./sections/section-overview";
import { SectionWalletSpot } from "./sections/section-wallet-spot";

export type DashTestSectionId = "auth" | "overview" | "wallet-spot";

const SECTIONS: {
  id: DashTestSectionId;
  step: number;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "auth",
    step: 1,
    title: "احراز هویت",
    subtitle: "توکن، کاربر، دسترسی‌ها",
  },
  {
    id: "overview",
    step: 2,
    title: "نمای کلی",
    subtitle: "اسکلت داشبورد و خلاصه موجودی",
  },
  {
    id: "wallet-spot",
    step: 3,
    title: "کیف پول اسپات",
    subtitle: "TRON — USDT / TRX",
  },
];

export function DashTestClient() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] =
    useState<DashTestSectionId>("wallet-spot");
  const [userName, setUserName] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [caps, setCaps] = useState<CapabilitiesResponse | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const bumpRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth?next=/dashtest");
      return;
    }
    const stored = getStoredUser();
    if (stored?.fullName) setUserName(stored.fullName);
    if (stored?.id) setUserId(stored.id);

    void (async () => {
      try {
        const me = await fetchMe();
        setUserName(me.fullName);
        setUserId(me.id);
        localStorage.setItem("user", JSON.stringify(me));
        const capabilities = await fetchCapabilities("sarafy");
        setCaps(capabilities);
        setReady(true);
      } catch {
        clearAuthSession();
        router.replace("/auth?next=/dashtest");
      }
    })();
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0c12] text-sm text-zinc-500">
        بارگذاری Dash Test…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0c12] text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-amber-500/20 bg-[#0a0c12]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-widest text-amber-400">
              Dev only · /dashtest
            </p>
            <h1 className="text-lg font-bold text-white">
              بازنویسی داشبورد — حالت تست
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href="/dashboard"
              className="rounded-lg border border-white/10 px-3 py-1.5 text-zinc-400 hover:text-white"
            >
              داشبورد واقعی
            </Link>
            <button
              type="button"
              onClick={bumpRefresh}
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-cyan-300"
            >
              رفرش داده
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[220px_1fr] sm:px-6">
        <nav className="space-y-1 lg:sticky lg:top-20 lg:self-start">
          <p className="mb-2 px-2 text-xs text-zinc-500">مراحل</p>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setActiveSection(s.id);
                document
                  .getElementById(`section-${s.id}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`flex w-full flex-col rounded-xl border px-3 py-2.5 text-start transition ${
                activeSection === s.id
                  ? "border-amber-500/50 bg-amber-500/10"
                  : "border-white/5 bg-zinc-900/40 hover:border-white/15"
              }`}
            >
              <span className="text-[10px] text-zinc-500">مرحله {s.step}</span>
              <span className="text-sm font-medium text-white">{s.title}</span>
              <span className="text-[11px] text-zinc-500">{s.subtitle}</span>
            </button>
          ))}
        </nav>

        <div className="space-y-8 pb-16">
          <SectionAuth
            id="section-auth"
            userName={userName}
            userId={userId}
            caps={caps}
            onFocus={() => setActiveSection("auth")}
          />

          <SectionOverview
            id="section-overview"
            userName={userName}
            refreshKey={refreshKey}
            onFocus={() => setActiveSection("overview")}
          />

          <SectionWalletSpot
            id="section-wallet-spot"
            refreshKey={refreshKey}
            onRefresh={bumpRefresh}
            onFocus={() => setActiveSection("wallet-spot")}
          />
        </div>
      </div>
    </div>
  );
}
