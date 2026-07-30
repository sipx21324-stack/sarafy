"use client";

import type { ReactNode } from "react";

type Props = {
  id: string;
  step: number;
  title: string;
  badge?: string;
  children: ReactNode;
  onFocus?: () => void;
};

export function SectionShell({
  id,
  step,
  title,
  badge,
  children,
  onFocus,
}: Props) {
  return (
    <section
      id={id}
      onMouseEnter={onFocus}
      className="scroll-mt-24 rounded-2xl border border-white/10 bg-zinc-900/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-xs font-bold text-amber-400">
            {step}
          </span>
          <h2 className="font-semibold text-white">{title}</h2>
        </div>
        {badge ? (
          <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 text-[11px] text-zinc-400">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
