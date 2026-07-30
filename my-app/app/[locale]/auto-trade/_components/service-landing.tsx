import Link from "next/link";
import { ExchangeHeader } from "../../components/exchange-header";

type ServiceLandingProps = {
  title: string;
  subtitle: string;
  description: string;
  features: { title: string; description: string }[];
  accent?: "amber" | "cyan" | "violet" | "emerald" | "rose";
  ctaHref?: string;
  ctaLabel?: string;
};

const accentBorder: Record<string, string> = {
  amber: "border-amber-500/30 from-amber-500/15",
  cyan: "border-cyan-500/30 from-cyan-500/15",
  violet: "border-violet-500/30 from-violet-500/15",
  emerald: "border-emerald-500/30 from-emerald-500/15",
  rose: "border-rose-500/30 from-rose-500/15",
};

export function ServiceLanding({
  title,
  subtitle,
  description,
  features,
  accent = "amber",
  ctaHref = "/auto-trade/dashboard",
  ctaLabel = "رفتن به داشبورد",
}: ServiceLandingProps) {
  const border = accentBorder[accent];

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#050810] text-zinc-100">
      <ExchangeHeader />
      <main className="auto-trade-hero-bg relative flex-1">
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div
            className={`rounded-3xl border bg-gradient-to-l p-8 sm:p-12 ${border}`}
          >
            <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400">
              {subtitle}
            </span>
            <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl leading-8 text-zinc-400">
              {description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={ctaHref}
                className="inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-l from-amber-500 to-amber-600 px-6 text-sm font-semibold text-[#050810]"
              >
                {ctaLabel}
              </Link>
              <Link
                href="/auto-trade"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-6 text-sm text-white hover:bg-white/5"
              >
                بازگشت به اتو ترید
              </Link>
              <Link
                href="/auto-trade/subscribe"
                className="inline-flex h-11 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 px-6 text-sm text-amber-300"
              >
                خرید اشتراک
              </Link>
            </div>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <article
                key={f.title}
                className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6"
              >
                <h3 className="font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-500">
                  {f.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
