"use client";

import { cardClass, inputClass } from "../../components/auth-ui";
import { fetchCustomers, type CustomerUser } from "@/lib/api";
import { Search } from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

const KYC_LABELS: Record<string, string> = {
  pending: "در انتظار",
  approved: "تأیید شده",
  rejected: "رد شده",
};

function formatToman(n: string | null | undefined): string {
  if (n == null || n === "") return "—";
  try {
    return new Intl.NumberFormat("fa-IR").format(BigInt(n));
  } catch {
    return n;
  }
}

function isSarafyUser(user: CustomerUser): boolean {
  return user.products.some((p) => p.product === "sarafy" && p.active);
}

export function UsersClient() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{
    items: CustomerUser[];
    total: number;
    pages: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (q: string, p: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCustomers({ search: q || undefined, page: p });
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

  const sarafyUsers = useMemo(
    () => (data?.items ?? []).filter(isSarafyUser),
    [data?.items],
  );

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSearch(String(form.get("q") ?? "").trim());
    setPage(1);
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">کاربران صرافی</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          کاربران ثبت‌نام‌شده در سرویس Sarafy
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
            placeholder="جستجو: نام، موبایل، ایمیل"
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
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-elevated text-muted-foreground">
              <th className="px-4 py-3 text-start font-medium">نام</th>
              <th className="px-4 py-3 text-start font-medium">موبایل</th>
              <th className="px-4 py-3 text-start font-medium">موجودی تومان</th>
              <th className="px-4 py-3 text-start font-medium">KYC</th>
              <th className="px-4 py-3 text-start font-medium">تاریخ عضویت</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  در حال بارگذاری…
                </td>
              </tr>
            )}
            {!loading &&
              sarafyUsers.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {u.fullName}
                  </td>
                  <td className="px-4 py-3 tabular-nums" dir="ltr">
                    {u.phone}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        u.balanceToman && u.balanceToman !== "0"
                          ? "font-semibold text-emerald-700 dark:text-emerald-400"
                          : "text-muted-foreground"
                      }
                      dir="ltr"
                    >
                      {formatToman(u.balanceToman)}
                    </span>
                    {u.balanceToman && u.balanceToman !== "0" && (
                      <span className="ms-1 text-xs text-muted-foreground">
                        تومان
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-muted-foreground">L{u.kycLevel}</span>
                    <span className="mx-1.5 text-border">·</span>
                    <span
                      className={
                        u.kycStatus === "approved"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : u.kycStatus === "rejected"
                            ? "text-red-600 dark:text-red-400"
                            : "text-amber-600 dark:text-amber-400"
                      }
                    >
                      {KYC_LABELS[u.kycStatus] ?? u.kycStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString("fa-IR")}
                  </td>
                </tr>
              ))}
            {!loading && sarafyUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  کاربر صرافی یافت نشد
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

      {!loading && data && (
        <p className="mt-3 text-center text-xs text-muted-foreground">
          {sarafyUsers.length.toLocaleString("fa-IR")} کاربر Sarafy در این صفحه
          {search ? ` (جستجو: «${search}»)` : ""}
        </p>
      )}
    </div>
  );
}
