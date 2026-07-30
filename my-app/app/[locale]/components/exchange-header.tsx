"use client";

import { clearAuthSession, getAuthToken, getStoredUser } from "@/lib/api";
import { Link, useRouter } from "@/i18n/routing";
import {
  ChevronDown,
  Coins,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { ExchangeNavMenu } from "./exchange-nav-menu";
import { HeaderWalletBalance } from "./header-wallet-balance";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

function UserAuthSection() {
  const t = useTranslations("header");
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = getAuthToken();
    setLoggedIn(!!token);
    const user = getStoredUser();
    setUserName(user?.fullName ?? null);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function handleLogout() {
    clearAuthSession();
    setOpen(false);
    router.replace("/");
  }

  if (!mounted) {
    return (
      <div className="h-9 w-24 rounded-full bg-hover sm:w-28" aria-hidden />
    );
  }

  if (!loggedIn) {
    return (
      <Link
        href="/auth"
        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-l from-amber-500 to-amber-600 px-3 py-2 text-xs font-semibold text-accent-on transition hover:from-amber-400 sm:px-4 sm:text-sm"
      >
        <LogIn className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
        <span>{t("authCta")}</span>
      </Link>
    );
  }

  const initials = userName?.trim().charAt(0) || "?";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-lg border border-border-subtle bg-hover py-1.5 pr-2 pl-3 text-sm transition hover:border-border hover:bg-hover/80 sm:pr-3"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-cyan-500 text-xs font-bold text-accent-on">
          {initials}
        </span>
        <span className="hidden max-w-[8rem] truncate text-foreground sm:inline">
          {userName ?? t("myAccount")}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 top-[calc(100%+0.5rem)] z-50 min-w-[12rem] overflow-hidden rounded-xl border border-border bg-popover py-1 shadow-xl shadow-black/20 dark:shadow-black/40"
        >
          <div className="border-b border-border-subtle px-4 py-2.5 sm:hidden">
            <p className="truncate text-sm font-medium text-foreground">{userName}</p>
          </div>
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted-foreground transition hover:bg-hover hover:text-foreground"
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-cyan-500 dark:text-cyan-400" aria-hidden />
            {t("dashboard")}
          </Link>
          <Link
            href="/dashboard/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted-foreground transition hover:bg-hover hover:text-foreground"
          >
            <Settings className="h-4 w-4 shrink-0 text-violet-500 dark:text-violet-400" aria-hidden />
            {t("profileSettings")}
          </Link>
          <Link
            href="/dashboard/tickets"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted-foreground transition hover:bg-hover hover:text-foreground"
          >
            <MessageSquare className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden />
            {t("tickets")}
          </Link>
          <Link
            href="/wallet"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted-foreground transition hover:bg-hover hover:text-foreground"
          >
            <Wallet className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden />
            {t("wallet")}
          </Link>
          <Link
            href="/wallet/charge"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="mx-2 mb-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-l from-emerald-500 to-teal-600 px-3 py-2.5 text-sm font-semibold text-accent-on transition hover:from-emerald-400"
          >
            <PlusCircle className="h-4 w-4 shrink-0" aria-hidden />
            {t("chargeAccount")}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-start text-sm text-red-600 transition hover:bg-red-500/10 dark:text-red-300"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden />
            {t("logout")}
          </button>
        </div>
      )}
    </div>
  );
}

export function ExchangeHeader() {
  const tHeader = useTranslations("header");
  const tNav = useTranslations("nav");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-header backdrop-blur-xl">
      <div className="flex h-14 w-full items-center justify-between gap-4 border-b border-border-subtle px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle text-muted-foreground lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={tNav("mobileAria")}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden />
            ) : (
              <Menu className="h-5 w-5" aria-hidden />
            )}
          </button>
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-cyan-500 shadow-lg shadow-cyan-500/20">
              <Coins className="h-5 w-5 text-accent-on" strokeWidth={2.25} aria-hidden />
            </span>
            <span className="text-lg font-bold text-foreground">
              {tHeader("brandExchange")}{" "}
              <span className="bg-gradient-to-l from-amber-500 to-cyan-600 bg-clip-text text-transparent dark:from-amber-300 dark:to-cyan-400">
                Sarafy
              </span>
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <LanguageSwitcher />
          <HeaderWalletBalance />
          <UserAuthSection />
        </div>
      </div>

      <div className="hidden w-full lg:block">
        <div className="flex h-12 w-full items-stretch px-4 lg:px-8">
          <ExchangeNavMenu />
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 top-14 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-overlay backdrop-blur-sm"
            aria-label={tNav("closeMenu")}
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-x-0 top-0 max-h-[calc(100vh-3.5rem)] overflow-y-auto border-b border-border bg-surface p-4 shadow-2xl">
            <ExchangeNavMenu onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </header>
  );
}
