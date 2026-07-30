import { Link } from "@/i18n/routing";
import { ExchangeHeader } from "../components/exchange-header";
import { formatLaunchDateFa } from "./sib-coin-constants";
import { SibCoinCountdown } from "./sib-coin-countdown";
import { SibCoinDropForm } from "./sib-coin-drop-form";
import { SibCoinWhitepaper } from "./sib-coin-whitepaper";

const stats = [
  { value: "1B", label: "عرضه کل SIB" },
  { value: "۱۵٪", label: "سهم Community Drop" },
  { value: "۴۰٪", label: "حداکثر تخفیف کارمزد" },
  { value: "TRC-20", label: "شبکه اولیه" },
];

const launchFa = formatLaunchDateFa();

const navAnchors = [
  { href: "#drop", label: "Drop" },
  { href: "#utility", label: "کاربرد" },
  { href: "#tokenomics", label: "توکنومیک" },
  { href: "#whitepaper", label: "Whitepaper" },
  { href: "#roadmap", label: "نقشه راه" },
];

export function SibCoinLanding() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <ExchangeHeader />

      <main className="exchange-grid-bg relative flex-1">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-rose-600/20 blur-[120px]" />
          <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full bg-amber-500/15 blur-[100px]" />
          <div className="absolute bottom-0 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[100px]" />
        </div>

        {/* Hero */}
        <section className="relative border-b border-white/5">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/10 px-4 py-1.5 text-sm font-medium text-rose-300">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-400" />
                  </span>
                  آماده عرضه — کمپین Drop فعال
                </div>
                <p className="mt-6 text-sm font-medium tracking-wide text-amber-400/90">
                  Sarafy Ecosystem Token
                </p>
                <h1 className="mt-2 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-[3.25rem]">
                  سیب کوین{" "}
                  <span
                    className="bg-gradient-to-l from-rose-400 via-amber-300 to-rose-300 bg-clip-text text-transparent"
                    dir="ltr"
                  >
                    SIB
                  </span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-8 text-zinc-400 sm:text-lg">
                  توکن بومی صرافی Sarafy برای کارمزد، استیکینگ، حاکمیت و پاداش
                  Drop. عرضه اولیه (TGE) و لیستینگ اسپات —{" "}
                  <strong className="text-white">تا ۱۵ روز دیگر</strong>.
                </p>
                <p className="mt-2 text-xs text-zinc-500">{launchFa}</p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#drop"
                    className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-l from-rose-500 to-amber-500 px-8 text-sm font-bold text-[#06080d] transition hover:brightness-110"
                  >
                    ورود به Drop
                  </a>
                  <a
                    href="#whitepaper"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/5 px-8 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    مطالعه Whitepaper
                  </a>
                </div>

                <nav className="mt-8 flex flex-wrap gap-2">
                  {navAnchors.map((a) => (
                    <a
                      key={a.href}
                      href={a.href}
                      className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-400 transition hover:border-rose-500/30 hover:text-rose-300"
                    >
                      {a.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-rose-500/20 to-amber-500/10 blur-2xl" />
                <div className="relative overflow-hidden rounded-3xl border border-rose-500/30 bg-gradient-to-br from-[#12151f] to-[#0a0c14] p-6 shadow-2xl sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-zinc-500">شمارش معکوس TGE</p>
                      <p className="mt-1 text-sm font-medium text-rose-300">
                        تا لیستینگ اسپات
                      </p>
                    </div>
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-xl font-black text-[#06080d] shadow-lg"
                      dir="ltr"
                    >
                      SIB
                    </div>
                  </div>
                  <div className="mt-6">
                    <SibCoinCountdown />
                  </div>
                  <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>قیمت TGE (هدف)</span>
                      <span dir="ltr" className="text-amber-300">
                        $0.008
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-zinc-500">
                      <span>مارکت‌کپ اولیه</span>
                      <span dir="ltr" className="text-zinc-300">
                        ~$8M FDV
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="relative border-b border-white/5 bg-black/20">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-white/5 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="bg-background px-4 py-8 text-center sm:py-10"
              >
                <p
                  className="text-2xl font-bold text-rose-300 sm:text-3xl"
                  dir="ltr"
                >
                  {s.value}
                </p>
                <p className="mt-2 text-xs text-zinc-500 sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Drop + form */}
        <section id="drop" className="relative scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-14">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-rose-400">
                  Dropship Drop
                </span>
                <h2 className="mt-2 text-3xl font-bold text-white">
                  رزرو سهم قبل از عرضه
                </h2>
                <p className="mt-4 text-sm leading-8 text-zinc-400">
                  در مدل Dropship، SIB مستقیم به کیف Sarafy شما «حمل» می‌شود — بدون
                  پیش‌فروش مبهم. ثبت‌نام زودهنگام = اولویت در تخصیص ۱۵۰M توکن
                  Community Drop.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-zinc-400">
                  {[
                    "بدون هزینه ثبت‌نام در لیست Drop",
                    "بوست ۵٪ با کد معرف معتبر",
                    "تخصیص پس از KYC سطح ۱ و فعالیت در اسپات",
                    "شفافیت کامل در whitepaper و توکنومیک",
                  ].map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/spot"
                  className="mt-8 inline-flex text-sm font-medium text-cyan-400 hover:underline"
                >
                  آماده‌سازی: یک معامله در اسپات →
                </Link>
              </div>
              <div className="rounded-2xl border border-rose-500/25 bg-gradient-to-b from-rose-500/10 to-transparent p-6 sm:p-8">
                <h3 className="text-lg font-semibold text-white">
                  پیش‌ثبت‌نام Drop
                </h3>
                <p className="mt-1 text-xs text-zinc-500">
                  ظرفیت روزانه محدود — اولویت با ثبت زودتر
                </p>
                <div className="mt-6">
                  <SibCoinDropForm />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Token highlight */}
        <section className="relative py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-l from-rose-950/40 via-[#0c0e16] to-amber-950/30">
              <div className="grid lg:grid-cols-2">
                <div className="p-8 sm:p-12">
                  <h2 className="text-2xl font-bold text-white sm:text-3xl">
                    چرا SIB متفاوت است؟
                  </h2>
                  <p className="mt-4 text-sm leading-8 text-zinc-400">
                    برخلاف توکن‌های صرفاً تبلیغاتی، SIB از روز اول به درآمد واقعی
                    Sarafy متصل است: کارمزد اسپات، شارژ تومانی، Sib Pay و
                    Auto-Trade.
                  </p>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {[
                      { n: "01", t: "Real yield", d: "استیکینگ از کارمزد پلتفرم" },
                      { n: "02", t: "Buyback", d: "۲۰٪ کارمزد SIB برای سوزاندن" },
                      { n: "03", t: "Governance", d: "رأی جامعه روی لیستینگ" },
                      { n: "04", t: "Composability", d: "Sib Wallet + صرافی" },
                    ].map((x) => (
                      <div
                        key={x.n}
                        className="rounded-xl border border-white/5 bg-black/20 p-4"
                      >
                        <span className="text-xs font-bold text-rose-500">
                          {x.n}
                        </span>
                        <p className="mt-1 font-semibold text-white">{x.t}</p>
                        <p className="mt-1 text-xs text-zinc-500">{x.d}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative flex items-center justify-center bg-black/30 p-8 lg:min-h-[360px]">
                  <div className="relative">
                    <div className="absolute inset-0 animate-pulse rounded-full bg-rose-500/30 blur-3xl" />
                    <div
                      className="relative flex h-48 w-48 items-center justify-center rounded-full border-2 border-rose-500/50 bg-gradient-to-br from-rose-600/30 to-amber-600/20 shadow-2xl sm:h-56 sm:w-56"
                      style={{ animation: "wallet-float 5s ease-in-out infinite" }}
                    >
                      <div className="text-center">
                        <p
                          className="text-5xl font-black tracking-tight text-white sm:text-6xl"
                          dir="ltr"
                        >
                          SIB
                        </p>
                        <p className="mt-2 text-xs text-rose-200/80">
                          Sib Coin
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Whitepaper */}
        <section
          id="whitepaper"
          className="relative scroll-mt-20 border-t border-white/5 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="mb-12 text-center">
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-medium text-zinc-400">
                Whitepaper v1.0 — پیش از TGE
              </span>
              <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
                سند فنی و توکنومیک
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-500">
                شفاف، قابل ممیزی، هم‌راستا با راه‌اندازی Drop و لیستینگ ۱۵ روزه
              </p>
            </div>
            <SibCoinWhitepaper />
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-white/5 py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              ۱۵ روز تا TGE — جایگاه Drop را از دست ندهید
            </h2>
            <p className="mt-4 text-sm leading-8 text-zinc-400">
              حساب Sarafy بسازید، KYC را تکمیل کنید و در کمپین Dropship شرکت
              کنید.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full bg-gradient-to-l from-rose-500 to-amber-500 px-8 text-sm font-bold text-[#06080d]"
              >
                ثبت‌نام Sarafy
              </Link>
              <a
                href="#drop"
                className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full border border-white/15 px-8 text-sm text-white hover:bg-white/5"
              >
                رزرو Drop
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
