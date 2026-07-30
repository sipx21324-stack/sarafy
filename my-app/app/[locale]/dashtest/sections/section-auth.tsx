"use client";

import { getAuthToken, type CapabilitiesResponse } from "@/lib/api";
import { SectionShell } from "./section-shell";

type Props = {
  id: string;
  userName: string | null;
  userId: string | null;
  caps: CapabilitiesResponse | null;
  onFocus?: () => void;
};

export function SectionAuth({
  id,
  userName,
  userId,
  caps,
  onFocus,
}: Props) {
  const token = getAuthToken();
  const tokenPreview = token
    ? `${token.slice(0, 12)}…${token.slice(-8)}`
    : "—";

  return (
    <SectionShell
      id={id}
      step={1}
      title="احراز هویت"
      badge="JWT + Sarafy"
      onFocus={onFocus}
    >
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-lg bg-black/30 p-3">
          <dt className="text-xs text-zinc-500">کاربر</dt>
          <dd className="mt-1 font-medium text-white">{userName ?? "—"}</dd>
        </div>
        <div className="rounded-lg bg-black/30 p-3">
          <dt className="text-xs text-zinc-500">شناسه</dt>
          <dd className="mt-1 truncate font-mono text-xs text-cyan-300" dir="ltr">
            {userId ?? "—"}
          </dd>
        </div>
        <div className="rounded-lg bg-black/30 p-3 sm:col-span-2">
          <dt className="text-xs text-zinc-500">توکن</dt>
          <dd className="mt-1 font-mono text-xs text-zinc-400" dir="ltr">
            {tokenPreview}
          </dd>
        </div>
        <div className="rounded-lg bg-black/30 p-3 sm:col-span-2">
          <dt className="text-xs text-zinc-500">KYC / محصول</dt>
          <dd className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs">
              KYC {caps?.kycLevel ?? 0} — {caps?.kycStatus ?? "—"}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                caps?.hasProduct
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-red-500/20 text-red-300"
              }`}
            >
              Sarafy {caps?.hasProduct ? "فعال" : "غیرفعال"}
            </span>
          </dd>
        </div>
      </dl>
    </SectionShell>
  );
}
