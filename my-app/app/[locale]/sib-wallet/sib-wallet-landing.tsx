import Link from "next/link";
import { ExchangeHeader } from "../components/exchange-header";

const stats = [
  { value: "۱۰۰+", label: "بلاک‌چین پشتیبانی‌شده" },
  { value: "۱M+", label: "تراکنش امن (هدف)" },
  { value: "۰", label: "دسترسی Sarafy به کلید خصوصی" },
  { value: "به‌زودی", label: "انتشار اپ" },
];

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <path
          d="M12 2L4 6v6c0 5 3.5 9.5 8 10 4.5-.5 8-5 8-10V6l-8-4z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: "کلیدها مال شماست",
    description:
      "کیف غیرحضانتی — seed phrase فقط روی دستگاه شما؛ Sarafy به دارایی دسترسی ندارد.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M8 12h8M12 8v8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    title: "مبادله آنی",
    description:
      "تبدیل رمزارزها درون کیف با مسیریابی هوشمند و کارمزد شفاف — بدون خروج از اپ.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <rect
          x="3"
          y="6"
          width="18"
          height="13"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    title: "کارت و پرداخت",
    description:
      "اتصال به درگاه NowPayments و خرید مستقیم با رمزارز یا تومان (به‌زودی).",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <path
          d="M4 12h16M12 4v16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    title: "چندزنجیره‌ای",
    description:
      "بیت‌کوین، اتریوم، BNB Chain، Polygon، Solana، Tron و ده‌ها شبکه دیگر.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <path
          d="M7 8h10v8H7zM9 6h6v2H9zM9 16h6v2H9z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: "مرورگر DApp",
    description:
      "اتصال امن به DeFi، NFT و بازی‌های Web3 با تأیید هر تراکنش.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <path
          d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: "استیکینگ و کسب درآمد",
    description:
      "استیک دارایی‌های پشتیبانی‌شده و مشاهده پاداش به‌صورت لحظه‌ای.",
  },
];

const chains = [
  "Bitcoin",
  "Ethereum",
  "BNB",
  "Polygon",
  "Solana",
  "Tron",
  "Arbitrum",
  "Avalanche",
  "TON",
  "Base",
];

const assets = [
  { symbol: "BTC", name: "Bitcoin", balance: "۰.۴۲", fiat: "≈ ۱,۲۴۰$", color: "bg-orange-500" },
  { symbol: "ETH", name: "Ethereum", balance: "۲.۱۵", fiat: "≈ ۸,۹۰۰$", color: "bg-indigo-500" },
  { symbol: "USDT", name: "Tether", balance: "۱,۵۰۰", fiat: "≈ ۱,۵۰۰$", color: "bg-emerald-500" },
];

const steps = [
  {
    n: "۱",
    title: "دانلود و ساخت کیف",
    text: "اپ سیب ولت را نصب کنید؛ با یک عبارت بازیابی ۱۲ کلمه‌ای کیف بسازید.",
  },
  {
    n: "۲",
    title: "واریز یا خرید",
    text: "از صرافی Sarafy واریز کنید یا مستقیم با کارت رمزارز بخرید.",
  },
  {
    n: "۳",
    title: "نگهداری و معامله",
    text: "دارایی را نگه دارید، مبادله کنید یا به DAppها متصل شوید.",
  },
];

function WalletPhoneMock() {
  return (
    <div
      className="wallet-float relative mx-auto w-[280px] sm:w-[300px]"
      aria-hidden
    >
      <div className="absolute -inset-8 rounded-full bg-emerald-500/25 blur-3xl" />
      <div className="absolute -inset-4 rounded-[3rem] bg-cyan-500/10 blur-2xl" />
      <div className="relative rounded-[2.5rem] border border-white/15 bg-gradient-to-b from-zinc-800 to-zinc-950 p-2 shadow-2xl shadow-emerald-500/20">
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#0a0f14]">
          <div className="flex items-center justify-between px-5 pt-4 text-[10px] text-zinc-500">
            <span>۹:۴۱</span>
            <span className="flex gap-1">
              <span className="h-2 w-3 rounded-sm bg-zinc-600" />
              <span className="h-2 w-4 rounded-sm bg-zinc-500" />
            </span>
          </div>
          <div className="px-5 pb-2 pt-6 text-center">
            <p className="text-[11px] text-zinc-500">موجودی کل</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-white">
              $۱۱,۶۴۰
            </p>
            <p className="mt-1 text-xs text-emerald-400">+۲.۴٪ امروز</p>
          </div>
          <div className="mx-4 mb-4 flex gap-2">
            {["ارسال", "دریافت", "مبادله", "خرید"].map((action) => (
              <div
                key={action}
                className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-white/5 py-2.5"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 text-[10px] font-bold text-[#06080d]">
                  {action[0]}
                </span>
                <span className="text-[9px] text-zinc-400">{action}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/5 px-4 py-3">
            <p className="mb-2 text-[10px] font-medium text-zinc-500">دارایی‌ها</p>
            <ul className="space-y-2">
              {assets.map((a) => (
                <li
                  key={a.symbol}
                  className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold text-white ${a.color}`}
                  >
                    {a.symbol.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1 text-right">
                    <p className="text-xs font-semibold text-white">{a.name}</p>
                    <p className="text-[10px] text-zinc-500">{a.balance}</p>
                  </div>
                  <p className="text-xs font-medium text-zinc-300">{a.fiat}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-around border-t border-white/5 py-3 text-[9px] text-zinc-600">
            <span className="text-emerald-400">کیف</span>
            <span>کشف</span>
            <span>مبادله</span>
            <span>تنظیمات</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SibWalletLanding() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#050810] text-zinc-100">
      <ExchangeHeader />

      {/* Hero */}
      <section className="wallet-hero-bg relative overflow-hidden border-b border-white/5">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-500/12 via-transparent to-transparent" />
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-[100px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:py-20">
          <div className="text-center lg:text-right">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-300">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 text-xs font-bold text-[#050810]">
                سیب
              </span>
              کیف پول رسمی اکوسیستم Sarafy
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
              کیف پولی که{" "}
              <span className="bg-gradient-to-l from-emerald-300 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                به شما اعتماد می‌کند
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-9 text-zinc-400 lg:mx-0">
              سیب ولت — امن، ساده و چندزنجیره‌ای. نگهداری، واریز، مبادله و
              اتصال به Web3؛ الهام‌گرفته از تجرب‌ی حرفه‌ای Trust Wallet، بومی‌سازی‌شده
              برای کاربر Sarafy.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="#download"
                className="inline-flex h-12 min-w-[200px] items-center justify-center gap-2 rounded-full bg-gradient-to-l from-emerald-500 to-emerald-600 px-8 text-base font-semibold text-[#050810] shadow-lg shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-emerald-500"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-2.76 2.45-.79 0-1.05-.5-2.11-.5-1.06 0-1.39.49-2.16.52-.78.03-1.65-.82-2.76-2.45C6.98 18.04 5.5 15.12 5.5 12c0-4.14 3.36-7.5 7.5-7.5 2.11 0 3.98.88 5.29 2.28-.49-.15-1.01-.23-1.54-.23-3.04 0-5.5 2.46-5.5 5.5 0 2.03 1.1 3.8 2.73 4.72zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                </svg>
                دانلود اپ
              </Link>
              <Link
                href="/auth"
                className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full border border-white/15 bg-white/5 px-8 text-base font-medium text-white transition hover:bg-white/10"
              >
                ساخت کیف در Sarafy
              </Link>
            </div>
            <p className="mt-4 text-xs text-zinc-600">
              iOS · Android · افزونه مرورگر — به‌زودی در استورها
            </p>
          </div>
          <WalletPhoneMock />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-white/10 bg-zinc-900/50 px-4 py-5 text-center backdrop-blur-sm"
              >
                <p className="text-2xl font-bold text-white sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs text-zinc-500 sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Download strip */}
      <section
        id="download"
        className="border-b border-white/5 bg-zinc-950/80 px-4 py-10 sm:px-6"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="text-center sm:text-right">
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              همه‌جا همراه شما
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              نسخه موبایل و افزونه — همگام با حساب Sarafy
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {[
              { label: "App Store", sub: "به‌زودی" },
              { label: "Google Play", sub: "به‌زودی" },
              { label: "Chrome", sub: "به‌زودی" },
            ].map((store) => (
              <div
                key={store.label}
                className="flex min-w-[140px] items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/60 px-4 py-3 opacity-80"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
                  ↓
                </span>
                <div className="text-right">
                  <p className="text-[10px] text-zinc-500">{store.sub}</p>
                  <p className="text-sm font-semibold text-white">{store.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            همه‌چیز در یک کیف
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-zinc-500">
            از نگهداری امن تا مبادله و DeFi — بدون پیچیدگی اضافه
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article
              key={f.title}
              className="group rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-900/80 to-zinc-950/80 p-6 transition hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 text-emerald-400 transition group-hover:from-emerald-500/30">
                {f.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-7 text-zinc-500">{f.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Chains */}
      <section className="border-y border-white/5 bg-[#070c12] py-12">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <p className="text-sm font-medium text-emerald-400">شبکه‌های پشتیبانی‌شده</p>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            یک کیف، صدها زنجیره
          </h2>
        </div>
        <div className="wallet-marquee mt-8 flex gap-4 overflow-hidden">
          <div className="wallet-marquee-track flex shrink-0 gap-4">
            {[...chains, ...chains].map((c, i) => (
              <span
                key={`${c}-${i}`}
                className="whitespace-nowrap rounded-full border border-white/10 bg-zinc-900/60 px-6 py-3 text-sm font-medium text-zinc-300"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-bl from-emerald-500/10 via-zinc-900/50 to-transparent p-8 sm:p-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                <svg viewBox="0 0 24 24" fill="none" className="h-9 w-9" aria-hidden>
                  <path
                    d="M12 2l8 4v6c0 5.5-3.5 10.5-8 11-4.5-.5-8-5.5-8-11V6l8-4z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 12l2 2 4-4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <ul className="mt-8 space-y-4">
                {[
                  "رمزنگاری AES-256 روی دستگاه",
                  "بیومتریک و PIN — Face ID / اثر انگشت",
                  "پشتیبان‌گیری رمزگذاری‌شده با عبارت ۱۲ کلمه‌ای",
                  "هشدار تراکنش و آدرس مشکوک",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-zinc-300">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="order-1 space-y-4 text-center lg:order-2 lg:text-right">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              امنیت در سطح Trust Wallet
            </h2>
            <p className="leading-8 text-zinc-400">
              سیب ولت غیرحضانتی است: کلید خصوصی هرگز به سرور Sarafy ارسال
              نمی‌شود. ممیزی امنیتی، محیط اجرای ایزوله و به‌روزرسانی‌های
              منظم — استانداردی که از کیف‌های جهانی انتظار دارید.
            </p>
            <Link
              href="/#security"
              className="inline-flex text-sm font-medium text-emerald-400 transition hover:text-emerald-300"
            >
              بیشتر درباره امنیت Sarafy ←
            </Link>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="border-t border-white/5 bg-zinc-950/50 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-white">
            در سه قدم شروع کنید
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.n}
                className="relative rounded-2xl border border-white/10 bg-zinc-900/40 p-6 text-center md:text-right"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 text-lg font-bold text-[#050810]">
                  {step.n}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-500">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sarafy integration */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-l from-zinc-900 via-zinc-900/80 to-emerald-950/30 p-8 sm:p-12">
          <div className="flex flex-col items-center gap-8 lg:flex-row lg:justify-between">
            <div className="max-w-xl text-center lg:text-right">
              <p className="text-sm text-cyan-400">یکپارچه با صرافی</p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                از Sarafy واریز کنید، در سیب ولت نگه دارید
              </h2>
              <p className="mt-4 leading-8 text-zinc-400">
                انتقال مستقیم بین حساب صرافی و کیف شخصی — بدون آدرس اشتباه و
                با تأیید دو مرحله‌ای.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/markets"
                className="inline-flex h-11 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-6 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20"
              >
                بازارهای Sarafy
              </Link>
              <Link
                href="/auth"
                className="inline-flex h-11 items-center justify-center rounded-full bg-white/10 px-6 text-sm font-medium text-white transition hover:bg-white/15"
              >
                ورود به حساب
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        id="notify"
        className="border-t border-white/5 bg-[#050810] px-4 py-16 sm:px-6"
      >
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            اولین نفر باشید که سیب ولت را دانلود می‌کند
          </h2>
          <p className="mt-3 text-zinc-500">
            ایمیل خود را ثبت کنید — هنگام انتشار iOS و Android خبر می‌گیرید.
          </p>
          <form className="mt-8 flex flex-col gap-3 sm:flex-row" action="#">
            <label htmlFor="wallet-notify-email" className="sr-only">
              ایمیل
            </label>
            <input
              id="wallet-notify-email"
              type="email"
              placeholder="you@example.com"
              dir="ltr"
              className="h-12 flex-1 rounded-xl border border-white/10 bg-zinc-900 px-4 text-left text-white outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="submit"
              className="h-12 rounded-xl bg-gradient-to-l from-emerald-500 to-emerald-600 px-8 font-semibold text-[#050810] transition hover:from-emerald-400"
            >
              ثبت ایمیل
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-white/5 px-4 py-8 text-center text-sm text-zinc-600">
        <p>© {new Date().getFullYear()} سیب ولت — بخشی از اکوسیستم Sarafy</p>
        <p className="mt-2 text-xs text-zinc-700">
          نگهداری رمزارز دارای ریسک است. عبارد بازیابی را در جای امن نگه دارید.
        </p>
        <Link href="/" className="mt-4 inline-block text-emerald-500/80 hover:text-emerald-400">
          بازگشت به صفحه صرافی
        </Link>
      </footer>
    </div>
  );
}
