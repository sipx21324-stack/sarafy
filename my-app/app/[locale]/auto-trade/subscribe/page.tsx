import type { Metadata } from "next";
import Link from "next/link";
import { AutoTradeShell } from "../_components/auto-trade-shell";

export const metadata: Metadata = {
  title: "اشتراک اتو ترید | Sarafy",
  description: "پلن‌های Pro و Enterprise برای اتو ترید",
};

const plans = [
  {
    name: "Starter",
    price: "رایگان",
    period: "محدود",
    features: ["۱ استراتژی", "چارت زنده", "۵ سیگنال/روز", "بدون بامب"],
    cta: "شروع رایگان",
    highlight: false,
  },
  {
    name: "Pro",
    price: "۴۹۹",
    period: "هزار تومان / ماه",
    features: [
      "۱۰ استراتژی",
      "بامب بهینه‌سازی",
      "سیگنال نامحدود",
      "تلگرام + کپی ترید",
      "ژورنال و اخبار",
    ],
    cta: "خرید Pro",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "تماس",
    period: "سفارشی",
    features: [
      "نیمه‌اتو ML اختصاصی",
      "API اختصاصی",
      "استودیو برامپ نامحدود",
      "پشتیبانی اختصاصی",
      "چند حساب تیمی",
    ],
    cta: "تماس با فروش",
    highlight: false,
  },
];

export default function SubscribePage() {
  return (
    <AutoTradeShell
      title="فروش اشتراک اتو ترید"
      subtitle="Subscription"
    >
      <p className="-mt-4 mb-8 max-w-2xl text-zinc-500">
        پلن متناسب با نیاز انتخاب کنید — پرداخت و فعال‌سازی پس از اتصال درگاه
        (به‌زودی).
      </p>
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`flex flex-col rounded-2xl border p-6 ${
              plan.highlight
                ? "border-amber-500/40 bg-gradient-to-b from-amber-500/15 to-zinc-900/50 ring-1 ring-amber-500/30"
                : "border-white/10 bg-zinc-900/40"
            }`}
          >
            {plan.highlight && (
              <span className="mb-3 w-fit rounded-full bg-amber-500/20 px-3 py-1 text-xs text-amber-300">
                پرفروش
              </span>
            )}
            <h2 className="text-xl font-bold text-white">{plan.name}</h2>
            <p className="mt-2 text-3xl font-bold text-amber-400">{plan.price}</p>
            <p className="text-sm text-zinc-500">{plan.period}</p>
            <ul className="mt-6 flex-1 space-y-2 text-sm text-zinc-400">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="text-amber-500">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={`mt-8 w-full rounded-xl py-3 text-sm font-semibold ${
                plan.highlight
                  ? "bg-gradient-to-l from-amber-500 to-orange-600 text-[#050810]"
                  : "border border-white/15 text-white hover:bg-white/5"
              }`}
            >
              {plan.cta}
            </button>
          </article>
        ))}
      </div>
      <p className="mt-8 text-center text-xs text-zinc-600">
        قبلاً اشتراک دارید؟{" "}
        <Link href="/auth" className="text-amber-400 hover:underline">
          ورود
        </Link>
      </p>
    </AutoTradeShell>
  );
}
