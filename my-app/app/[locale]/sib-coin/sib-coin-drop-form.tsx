"use client";

import { Link } from "@/i18n/routing";
import { notify } from "@/lib/toast";
import { useState } from "react";

const STORAGE_KEY = "sib_coin_drop_waitlist";

export function SibCoinDropForm() {
  const [email, setEmail] = useState("");
  const [referral, setReferral] = useState("");
  const [done, setDone] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      notify.error("ایمیل معتبر وارد کنید");
      return;
    }
    try {
      const list = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? "[]",
      ) as { email: string; referral?: string; at: string }[];
      if (!list.some((x) => x.email === trimmed)) {
        list.push({
          email: trimmed,
          referral: referral.trim() || undefined,
          at: new Date().toISOString(),
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
    } catch {
      /* ignore */
    }
    setDone(true);
    notify.success("در لیست Drop ثبت شدید");
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <p className="text-lg font-semibold text-emerald-300">ثبت‌نام انجام شد</p>
        <p className="mt-2 text-sm leading-7 text-zinc-400">
          برای تخصیص SIB، حساب Sarafy را تکمیل و KYC سطح ۱ را فعال کنید.
        </p>
        <Link
          href="/register"
          className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-emerald-500 px-6 text-sm font-semibold text-[#06080d]"
        >
          ساخت حساب Sarafy
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
          ایمیل
        </label>
        <input
          type="email"
          dir="ltr"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-rose-500/50"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
          کد معرف (اختیاری — +۵٪ سهم Drop)
        </label>
        <input
          type="text"
          dir="ltr"
          placeholder="SIB-REF-XXXX"
          value={referral}
          onChange={(e) => setReferral(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-rose-500/50"
        />
      </div>
      <button
        type="submit"
        className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-l from-rose-500 to-amber-500 text-sm font-bold text-[#06080d] transition hover:brightness-110"
      >
        رزرو جایگاه Drop
      </button>
      <p className="text-center text-[11px] leading-5 text-zinc-600">
        با ثبت‌نام، شرایط کمپین و whitepaper را می‌پذیرید. این فرم پیش‌ثبت‌نام
        است؛ تخصیص نهایی پس از KYC انجام می‌شود.
      </p>
    </form>
  );
}
