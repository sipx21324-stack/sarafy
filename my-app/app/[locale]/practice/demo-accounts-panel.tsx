"use client";

import { Link } from "@/i18n/routing";
import {
  createDemoAccount,
  deleteDemoAccount,
  fetchDemoAccounts,
  selectDemoAccount,
  type DemoAccount,
} from "@/lib/demo-accounts";
import { getAuthToken } from "@/lib/api";
import { isUnauthorizedError } from "@/lib/api";
import { notify } from "@/lib/toast";
import { Layers, Plus, Trash2, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

export function DemoAccountsPanel({
  onActiveChange,
}: {
  onActiveChange?: (account: DemoAccount | null) => void;
}) {
  const t = useTranslations("practice.demoAccounts");
  const [accounts, setAccounts] = useState<DemoAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [serviceDown, setServiceDown] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    setLoggedIn(Boolean(getAuthToken()));
    setAuthReady(true);
  }, []);

  const syncActive = useCallback(
    (list: DemoAccount[]) => {
      const active = list.find((a) => a.isActive) ?? list[0] ?? null;
      onActiveChange?.(active);
      return active;
    },
    [onActiveChange],
  );

  const load = useCallback(async () => {
    if (!getAuthToken()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const list = await fetchDemoAccounts();
      setAccounts(list);
      setServiceDown(false);
      syncActive(list);
    } catch (err) {
      if (isUnauthorizedError(err)) {
        setAccounts([]);
        onActiveChange?.(null);
      } else {
        setServiceDown(true);
      }
    } finally {
      setLoading(false);
    }
  }, [onActiveChange, syncActive]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const name = projectName.trim();
    if (name.length < 2) return;
    setCreating(true);
    try {
      const created = await createDemoAccount(name);
      const list = await fetchDemoAccounts();
      setAccounts(list);
      syncActive(list);
      setProjectName("");
      notify.success(t("addSuccess"));
      if (created.isActive) onActiveChange?.(created);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("serviceDown"));
    } finally {
      setCreating(false);
    }
  }

  async function handleSelect(id: string) {
    try {
      await selectDemoAccount(id);
      const list = await fetchDemoAccounts();
      setAccounts(list);
      const active = syncActive(list);
      if (active) notify.info(t("selected", { name: active.projectName }));
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("serviceDown"));
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDemoAccount(id);
      const list = await fetchDemoAccounts();
      setAccounts(list);
      syncActive(list);
      notify.info(t("deleted"));
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("serviceDown"));
    }
  }

  return (
    <aside
      className="flex w-full shrink-0 flex-col overflow-hidden border-l border-border bg-background lg:w-[240px]"
      aria-label={t("title")}
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <Layers className="h-3.5 w-3.5 text-emerald-500" aria-hidden />
        <p className="text-xs font-semibold text-foreground">{t("title")}</p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
        {authReady && !loggedIn ? (
          <div className="rounded-xl border border-border bg-surface-elevated p-3 text-center">
            <p className="text-[11px] text-muted-foreground">{t("loginRequired")}</p>
            <Link
              href="/auth?next=/practice"
              className="mt-2 inline-flex text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              {t("loginCta")}
            </Link>
          </div>
        ) : null}

        {serviceDown ? (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[10px] text-amber-800 dark:text-amber-200">
            {t("serviceDown")}
          </p>
        ) : null}

        <form onSubmit={handleCreate} className="border-b border-border pb-2">
          <label className="text-[10px] font-medium text-muted-foreground">
            {t("projectName")}
          </label>
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder={t("projectNamePlaceholder")}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs outline-none focus:border-emerald-500/50"
            maxLength={64}
            disabled={!authReady || !loggedIn || creating}
          />
          <button
            type="submit"
            disabled={!authReady || !loggedIn || creating || projectName.trim().length < 2}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            {creating ? t("adding") : t("add")}
          </button>
        </form>

        <div className="space-y-1">
          {loading ? (
            <p className="px-1 text-[10px] text-muted-foreground">{t("loading")}</p>
          ) : accounts.length === 0 ? (
            <p className="px-1 text-[10px] text-muted-foreground">{t("empty")}</p>
          ) : (
            accounts.map((account) => (
              <div
                key={account.id}
                className={`rounded-lg border px-2 py-2 transition ${
                  account.isActive
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-border bg-hover"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSelect(account.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-xs font-semibold text-foreground">
                      {account.projectName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Wallet className="h-3 w-3 shrink-0" aria-hidden />
                      <span dir="ltr">
                        {account.balanceUsdt.toLocaleString(undefined, {
                          maximumFractionDigits: 0,
                        })}{" "}
                        USDT
                      </span>
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(account.id)}
                    className="rounded-md p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                    aria-label={t("delete")}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {account.isActive ? (
                  <span className="mt-1.5 inline-block rounded-full bg-emerald-600/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    {t("active")}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSelect(account.id)}
                    className="mt-1.5 text-[10px] text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    {t("select")}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
