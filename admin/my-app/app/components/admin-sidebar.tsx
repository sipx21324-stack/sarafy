"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearAdminSession } from "@/lib/api";
import { useSupport } from "@/lib/support-context";
import { LayoutDashboard, Layers, LineChart, LogOut, MessageSquare, Receipt, Users } from "lucide-react";

const links = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/users", label: "کاربران صرافی", icon: Users, exact: false },
  { href: "/support", label: "تیکت پشتیبانی", icon: MessageSquare, exact: false, badge: true },
  { href: "/taxonomy", label: "Taxonomy", icon: Layers, exact: false },
  { href: "/tradeable", label: "تریدبل‌ها", icon: LineChart, exact: false },
  { href: "/deposits", label: "ریز شارژ حساب", icon: Receipt, exact: false },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { unreadThreads } = useSupport();

  function logout() {
    clearAdminSession();
    window.location.replace("/login");
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col border-e border-border bg-popover">
      <div className="border-b border-border px-5 py-5">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Sarafy Exchange
        </p>
        <p className="mt-1 text-base font-semibold text-foreground">پنل مدیریت</p>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {links.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-foreground font-medium text-background"
                  : "text-muted-foreground hover:bg-hover hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className="flex-1">{item.label}</span>
              {"badge" in item && item.badge && unreadThreads > 0 && (
                <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadThreads}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-red-500/10 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          خروج
        </button>
      </div>
    </aside>
  );
}
