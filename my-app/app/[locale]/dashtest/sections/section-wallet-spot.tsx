"use client";

import type { ReactNode } from "react";
import {
  ensureDepositAddress,
  fetchDeposits,
  fetchWalletOverview,
  fetchWithdrawals,
  requestWithdraw,
  type CryptoDepositRow,
  type WalletOverview,
} from "@/lib/api";
import { notify } from "@/lib/toast";
import { useCallback, useEffect, useState } from "react";
import { SectionShell } from "./section-shell";

type Props = {
  id: string;
  refreshKey: number;
  onRefresh: () => void;
  onFocus?: () => void;
};

type WalletTab = "receive" | "transfer";

function copyText(text: string) {
  void navigator.clipboard.writeText(text);
  notify.success("کپی شد");
}

export function SectionWalletSpot({
  id,
  refreshKey,
  onRefresh,
  onFocus,
}: Props) {
  const [wallet, setWallet] = useState<WalletOverview | null>(null);
  const [deposits, setDeposits] = useState<CryptoDepositRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<
    Awaited<ReturnType<typeof fetchWithdrawals>>
  >([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<WalletTab>("receive");
  const [creatingAddress, setCreatingAddress] = useState(false);

  const [transferAsset, setTransferAsset] = useState<"USDT" | "TRX">("USDT");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferring, setTransferring] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [w, d, wd] = await Promise.all([
        fetchWalletOverview(),
        fetchDeposits(),
        fetchWithdrawals(),
      ]);
      setWallet(w);
      setDeposits(d);
      setWithdrawals(wd);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "خطا در بارگذاری کیف پول");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const usdt =
    wallet?.balances.find((b) => b.asset === "USDT")?.available ?? "0";
  const trx =
    wallet?.balances.find((b) => b.asset === "TRX")?.available ?? "0";

  async function handleCreateAddress() {
    setCreatingAddress(true);
    try {
      await ensureDepositAddress();
      await load();
      onRefresh();
      notify.success("آدرس TRON ساخته شد");
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "خطا");
    } finally {
      setCreatingAddress(false);
    }
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    setTransferring(true);
    try {
      const res = await requestWithdraw({
        asset: transferAsset,
        toAddress: transferTo.trim(),
        amount: transferAmount.trim(),
      });
      notify.success(res.message);
      setTransferTo("");
      setTransferAmount("");
      await load();
      onRefresh();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "انتقال ناموفق");
    } finally {
      setTransferring(false);
    }
  }

  return (
    <SectionShell
      id={id}
      step={3}
      title="کیف پول اسپات — TRON"
      badge="تک‌نود · TronGrid"
      onFocus={onFocus}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-200">
          <span className="h-2 w-2 rounded-full bg-red-400" />
          TRON Mainnet
        </span>
        <span className="text-xs text-zinc-500">
          USDT (TRC20) + TRX — واریز USDT خودکار شناسایی می‌شود
        </span>
      </div>

      {loading && !wallet ? (
        <p className="text-sm text-zinc-500">در حال بارگذاری موجودی…</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <BalanceCard
              asset="USDT"
              network="TRC20"
              amount={usdt}
              accent="cyan"
            />
            <BalanceCard
              asset="TRX"
              network="Native"
              amount={trx}
              accent="violet"
            />
          </div>

          <div className="mt-5 flex gap-1 rounded-xl border border-white/10 bg-black/20 p-1">
            <TabButton
              active={tab === "receive"}
              onClick={() => setTab("receive")}
              label="دریافت"
            />
            <TabButton
              active={tab === "transfer"}
              onClick={() => setTab("transfer")}
              label="انتقال"
            />
          </div>

          <div className="mt-4 rounded-xl border border-white/5 bg-black/25 p-4">
            {tab === "receive" ? (
              <ReceivePanel
                deposit={wallet?.deposit ?? null}
                creating={creatingAddress}
                onCreate={() => void handleCreateAddress()}
              />
            ) : (
              <TransferPanel
                asset={transferAsset}
                onAssetChange={setTransferAsset}
                to={transferTo}
                onToChange={setTransferTo}
                amount={transferAmount}
                onAmountChange={setTransferAmount}
                maxUsdt={usdt}
                maxTrx={trx}
                submitting={transferring}
                onSubmit={(e) => void handleTransfer(e)}
              />
            )}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <HistoryBlock title="آخرین واریزها" empty="واریزی نیست">
              {deposits.slice(0, 5).map((d) => (
                <li
                  key={d.id}
                  className="flex justify-between gap-2 border-b border-white/5 py-2 text-xs"
                >
                  <span className="text-zinc-400">
                    {d.asset} · {d.status} ({d.confirmations}/
                    {d.requiredConfirmations})
                  </span>
                  <span className="shrink-0 text-emerald-400" dir="ltr">
                    +{d.amount}
                  </span>
                </li>
              ))}
            </HistoryBlock>
            <HistoryBlock title="آخرین انتقال‌ها" empty="انتقالی نیست">
              {withdrawals.slice(0, 5).map((w) => (
                <li
                  key={w.id}
                  className="flex justify-between gap-2 border-b border-white/5 py-2 text-xs"
                >
                  <span className="truncate text-zinc-400">
                    {w.asset} → {w.toAddress.slice(0, 8)}…
                  </span>
                  <span className="shrink-0 text-amber-300" dir="ltr">
                    -{w.amount} ({w.status})
                  </span>
                </li>
              ))}
            </HistoryBlock>
          </div>
        </>
      )}
    </SectionShell>
  );
}

function BalanceCard({
  asset,
  network,
  amount,
  accent,
}: {
  asset: string;
  network: string;
  amount: string;
  accent: "cyan" | "violet";
}) {
  const border =
    accent === "cyan" ? "border-cyan-500/30" : "border-violet-500/30";
  const bg = accent === "cyan" ? "bg-cyan-500/5" : "bg-violet-500/5";
  return (
    <div className={`rounded-xl border ${border} ${bg} p-4`}>
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold text-white">{asset}</span>
        <span className="text-[10px] text-zinc-500">{network}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold text-white" dir="ltr">
        {amount}
      </p>
      <p className="mt-1 text-[11px] text-zinc-500">موجودی ledger</p>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
        active
          ? "bg-amber-500 text-[#0a0c12]"
          : "text-zinc-400 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

function ReceivePanel({
  deposit,
  creating,
  onCreate,
}: {
  deposit: WalletOverview["deposit"];
  creating: boolean;
  onCreate: () => void;
}) {
  if (!deposit) {
    return (
      <div className="text-center">
        <p className="text-sm text-zinc-400">
          برای دریافت USDT/TRX روی TRON، ابتدا آدرس اختصاصی بسازید.
        </p>
        <button
          type="button"
          disabled={creating}
          onClick={onCreate}
          className="mt-4 rounded-full bg-cyan-500 px-5 py-2 text-sm font-semibold text-[#0a0c12] disabled:opacity-50"
        >
          {creating ? "در حال ساخت…" : "ساخت آدرس دریافت"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-zinc-400">
        به این آدرس فقط روی <strong className="text-white">TRON</strong> واریز
        کنید. شناسایی خودکار: USDT (TRC20).
      </p>
      <code
        className="mt-3 block break-all rounded-lg border border-cyan-500/20 bg-black/40 p-3 text-sm text-cyan-300"
        dir="ltr"
      >
        {deposit.address}
      </code>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => copyText(deposit.address)}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs hover:bg-white/5"
        >
          کپی آدرس
        </button>
        <span className="text-xs text-zinc-500">
          پشتیبانی: {deposit.assets.join(" · ")}
        </span>
      </div>
      {deposit.note ? (
        <p className="mt-3 text-xs text-amber-300/80">{deposit.note}</p>
      ) : null}
    </div>
  );
}

function TransferPanel({
  asset,
  onAssetChange,
  to,
  onToChange,
  amount,
  onAmountChange,
  maxUsdt,
  maxTrx,
  submitting,
  onSubmit,
}: {
  asset: "USDT" | "TRX";
  onAssetChange: (a: "USDT" | "TRX") => void;
  to: string;
  onToChange: (v: string) => void;
  amount: string;
  onAmountChange: (v: string) => void;
  maxUsdt: string;
  maxTrx: string;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const max = asset === "USDT" ? maxUsdt : maxTrx;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-zinc-400">
        انتقال از موجودی ledger (hot wallet). نیاز به{" "}
        <code className="text-xs text-amber-300">TRON_HOT_WALLET_PRIVATE_KEY</code>{" "}
        در سرور.
      </p>

      <div className="flex gap-2">
        {(["USDT", "TRX"] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => onAssetChange(a)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              asset === a
                ? "bg-violet-600 text-white"
                : "border border-white/10 text-zinc-400"
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      <label className="block text-xs text-zinc-500">
        آدرس مقصد (T…)
        <input
          value={to}
          onChange={(e) => onToChange(e.target.value)}
          className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
          dir="ltr"
          placeholder="TXyz…"
          required
        />
      </label>

      <label className="block text-xs text-zinc-500">
        مبلغ {asset}
        <div className="mt-1 flex gap-2">
          <input
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            className="flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
            dir="ltr"
            placeholder="0"
            required
          />
          <button
            type="button"
            onClick={() => onAmountChange(max)}
            className="shrink-0 rounded-lg border border-white/10 px-3 text-xs text-cyan-400"
          >
            حداکثر ({max})
          </button>
        </div>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-gradient-to-l from-amber-500 to-orange-600 py-2.5 text-sm font-semibold text-[#0a0c12] disabled:opacity-50"
      >
        {submitting ? "در حال ارسال…" : `انتقال ${asset}`}
      </button>
    </form>
  );
}

function HistoryBlock({
  title,
  empty,
  children,
}: {
  title: string;
  empty: string;
  children: ReactNode;
}) {
  const hasContent =
    children != null &&
    (Array.isArray(children) ? children.some(Boolean) : true);

  return (
    <div className="rounded-xl border border-white/5 bg-zinc-900/40 p-3">
      <h3 className="text-xs font-medium text-zinc-400">{title}</h3>
      <ul className="mt-2">
        {hasContent ? (
          children
        ) : (
          <li className="py-2 text-xs text-zinc-600">{empty}</li>
        )}
      </ul>
    </div>
  );
}
