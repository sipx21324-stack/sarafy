import Link from "next/link";
import { ExchangeHeader } from "../components/exchange-header";
import { autoTradeProducts } from "./_components/auto-trade-links";

const flow = [
  "تعریف استراتژی با برامپ در استودیو",
  "اتصال API بازار و اجرای تحلیل",
  "بهینه‌سازی batch (بامب) روی پارامترها",
  "سیگنال آینده → تأیید / افزایش حجم / رد",
  "اجرای اتو یا نیمه‌اتو ML + کپی ترید",
];

export function AutoTradeLanding() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#050810] text-zinc-100">
      <ExchangeHeader />

      <section className="auto-trade-hero-bg relative overflow-hidden border-b border-white/5">
        <div className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-amber-500/20 blur-[100px]" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-violet-500/15 blur-[90px]" />

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-sm text-amber-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
            </span>
            پلتفرم کوانت + هوش مصنوعی
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            اتو ترید{" "}
            <span className="bg-gradient-to-l from-amber-300 via-orange-400 to-amber-500 bg-clip-text text-transparent">
              Sarafy
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-9 text-zinc-400">
            استراتژی با برامپ بنویسید، به API وصل شوید، مثل QuantConnect بامب
            بهینه‌سازی بزنید، سیگنال آینده را تأیید کنید — با تلگرام، کپی ترید،
            ژورنال، اخبار و احساسات اجتماعی.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/auto-trade/dashboard"
              className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-l from-amber-500 to-orange-600 px-8 font-semibold text-[#050810]"
            >
              شروع در داشبورد
            </Link>
            <Link
              href="/auto-trade/subscribe"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/5 px-8 font-medium text-white hover:bg-white/10"
            >
              خرید اشتراک
            </Link>
            <Link
              href="/auto-trade/live"
              className="inline-flex h-12 items-center justify-center rounded-full border border-amber-500/30 px-8 text-amber-300 hover:bg-amber-500/10"
            >
              چارت زنده
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-white">
          جریان کار اتو ترید
        </h2>
        <ol className="mt-10 space-y-4">
          {flow.map((step, i) => (
            <li
              key={step}
              className="flex items-start gap-4 rounded-2xl border border-white/10 bg-zinc-900/40 p-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-sm font-bold text-amber-400">
                {i + 1}
              </span>
              <p className="pt-2 text-zinc-300">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-white/5 bg-zinc-950/50 px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-white">همه ماژول‌ها</h2>
          <p className="mt-2 text-zinc-500">
            داشبورد، چارت، سیگنال، بهینه‌سازی، سرویس‌های ML و اسکریپت تحلیل
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {autoTradeProducts.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="group rounded-2xl border border-white/10 bg-zinc-900/50 p-5 transition hover:border-amber-500/35 hover:bg-zinc-900/80"
              >
                <h3 className="font-semibold text-white group-hover:text-amber-200">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm text-zinc-500">{p.desc}</p>
                <span className="mt-4 inline-block text-xs text-amber-500/80">
                  ورود →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 text-center sm:px-6">
        <p className="text-zinc-500">
          نسخه نمایشی — اتصال API و اجرای واقعی پس از راه‌اندازی بک‌اند
        </p>
        <Link
          href="/auto-trade/subscribe"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-amber-500/20 px-6 text-sm font-medium text-amber-300 ring-1 ring-amber-500/40"
        >
          مشاهده پلن‌های اشتراک
        </Link>
      </section>
    </div>
  );
}
