import Link from "next/link";
import { ExchangeHeader } from "../../components/exchange-header";
import { autoTradeNav } from "./auto-trade-links";

type AutoTradeShellProps = {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  wide?: boolean;
};

export function AutoTradeShell({
  children,
  title,
  subtitle,
  wide = false,
}: AutoTradeShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#050810] text-zinc-100">
      <ExchangeHeader />
      <div className="border-b border-amber-500/20 bg-gradient-to-l from-amber-500/10 via-transparent to-transparent">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link href="/auto-trade" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-xs font-bold text-[#050810]">
              AT
            </span>
            <div>
              <p className="text-sm font-bold text-white">اتو ترید Sarafy</p>
              <p className="text-[10px] text-zinc-500">Auto Trade · Quant + ML</p>
            </div>
          </Link>
          <nav
            className="flex gap-2 overflow-x-auto pb-1"
            aria-label="زیرمنوی اتو ترید"
          >
            {autoTradeNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full border border-white/10 bg-zinc-900/60 px-3 py-1.5 text-xs text-zinc-400 transition hover:border-amber-500/30 hover:text-amber-200"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      {(title || subtitle) && (
        <div className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6">
          {subtitle && (
            <p className="text-sm text-amber-400/90">{subtitle}</p>
          )}
          {title && (
            <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              {title}
            </h1>
          )}
        </div>
      )}
      <main
        className={`mx-auto w-full flex-1 px-4 py-8 sm:px-6 sm:py-10 ${wide ? "max-w-7xl" : "max-w-6xl"}`}
      >
        {children}
      </main>
    </div>
  );
}
