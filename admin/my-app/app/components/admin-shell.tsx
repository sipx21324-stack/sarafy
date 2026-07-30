"use client";

import { getAdminToken } from "@/lib/api";
import { SupportProvider } from "@/lib/support-context";
import { useEffect, useState, type ReactNode } from "react";
import { AdminSidebar } from "./admin-sidebar";

export function AdminShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getAdminToken()) {
      window.location.replace("/login");
      return;
    }
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        در حال بررسی نشست…
      </div>
    );
  }

  return (
    <SupportProvider>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <div className="flex min-h-screen flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center border-b border-border px-6">
            <p className="text-sm text-muted-foreground">
              هسته بانکی · مدیریت کاربران Sarafy
            </p>
          </header>
          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </SupportProvider>
  );
}
