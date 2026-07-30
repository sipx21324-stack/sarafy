"use client";

import { cardClass, inputClass } from "../../components/auth-ui";
import { fetchAdminFiatDeposits, type AdminFiatDeposit } from "@/lib/api";
import { Search } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";

const STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار",
  redirected: "هدایت به درگاه",
  paid: "پرداخت شده",
  credited: "واریز شده",
  failed: "ناموفق",
  expired: "منقضی",
  cancelled: "لغو شده",
};

function formatToman(n: string): string {
  try {
    return new Intl.NumberFormat("fa-IR").format(BigInt(n));
  } catch {
    return n;
  }
}

function statusClass(status: string): string {
  if (status === "credited") return "text-emerald-600 dark:text-emerald-400";
  if (status === "failed" || status === "cancelled")
    return "text-red-600 dark:text-red-400";
  if (status === "paid") return "text-cyan-600 dark:text-cyan-400";
  return "text-amber-600 dark:text-amber-400";
}

export function DepositsClient() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{
    items: AdminFiatDeposit[];
    total: number;
    pages: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (q: string, p: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminFiatDeposits({
        search: q || undefined,
        page: p,
      });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در بارگذاری");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(search, page);
  }, [load, search, page]);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSearch(String(form.get("q") ?? "").trim());
    setPage(1);
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">ریز شارژ حساب</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          تراکنش‌های شارژ تومانی کاربران صرافی
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-6 flex gap-2">
        <div className="relative max-w-md flex-1">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            name="q"
            type="search"
            placeholder="جستجو: نام، موبایل، کد پیگیری"
            defaultValue={search}
            className={`${inputClass} ps-9`}
          />
        </div>
        <button
          type="submit"
          className="h-10 rounded-md bg-foreground px-4 text-sm font-medium text-background transition hover:opacity-90"
        >
          جستجو
        </button>
      </form>

      {error && (
        <p className="mb-4 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className={`${cardClass} overflow-x-auto p-0`}>
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-elevated text-muted-foreground">
              <th className="px-4 py-3 text-start font-medium">کاربر</th>
              <th className="px-4 py-3 text-start font-medium">مبلغ</th>
              <th className="px-4 py-3 text-start font-medium">درگاه</th>
              <th className="px-4 py-3 text-start font-medium">وضعیت</th>
              <th className="px-4 py-3 text-start font-medium">کد پیگیری</th>
              <th className="px-4 py-3 text-start font-medium">تاریخ</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  در حال بارگذاری…
                </td>
              </tr>
            )}
            {!loading &&
              data?.items.map((d) => (
                <tr key={d.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{d.user.fullName}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      {d.user.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-foreground" dir="ltr">
                      {formatToman(d.amountToman)}
                    </span>
                    <span className="ms-1 text-xs text-muted-foreground">تومان</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {d.gatewayLabel}
                  </td>
                  <td className="px-4 py-3">
                    <span className={statusClass(d.status)}>
                      {STATUS_LABELS[d.status] ?? d.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground" dir="ltr">
                    {d.refId ?? d.trackId ?? d.authority ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <p>{new Date(d.createdAt).toLocaleDateString("fa-IR")}</p>
                    <p className="text-xs">
                      {new Date(d.createdAt).toLocaleTimeString("fa-IR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </td>
                </tr>
              ))}
            {!loading && data?.items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  تراکنش شارژی یافت نشد
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
          >
            قبلی
          </button>
          <span className="text-sm text-muted-foreground">
            صفحه {page.toLocaleString("fa-IR")} از {data.pages.toLocaleString("fa-IR")}
            {" · "}
            {data.total.toLocaleString("fa-IR")} تراکنش
          </span>
          <button
            type="button"
            disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
          >
            بعدی
          </button>
        </div>
      )}
    </div>
  );
}
