const markets = [
  {
    symbol: "BTC",
    name: "بیت‌کوین",
    price: "۱۳,۶۸۱,۲۰۰,۰۰۰",
    unit: "تومان",
    change: "-0.44٪",
    up: false,
    volume: "۴۵.۸ میلیارد",
  },
  {
    symbol: "ETH",
    name: "اتریوم",
    price: "۳۷۷,۳۸۴,۹۰۰",
    unit: "تومان",
    change: "-1.06٪",
    up: false,
    volume: "۴۱.۱ میلیارد",
  },
  {
    symbol: "USDT",
    name: "تتر",
    price: "۱۷۸,۰۰۰",
    unit: "تومان",
    change: "-0.27٪",
    up: false,
    volume: "۲۰۴.۲ میلیارد",
  },
  {
    symbol: "TON",
    name: "تون",
    price: "۳۵۸,۴۹۲",
    unit: "تومان",
    change: "+0.38٪",
    up: true,
    volume: "۱۵.۱ میلیارد",
  },
  {
    symbol: "DOGE",
    name: "دوج‌کوین",
    price: "۱۸,۵۸۶",
    unit: "تومان",
    change: "-1.96٪",
    up: false,
    volume: "۳۱.۸ میلیارد",
  },
];

export function MarketPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-4 py-3 sm:px-6">
        <h2 className="font-semibold text-white">بازار ارز دیجیتال</h2>
        <div className="flex gap-2 text-xs">
          <span className="rounded-lg bg-cyan-500/20 px-3 py-1 font-medium text-cyan-300">
            پایه تومان
          </span>
          <span className="rounded-lg border border-white/10 px-3 py-1 text-zinc-500">
            پایه تتر
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-white/5 text-right text-xs text-zinc-500">
              <th className="px-4 py-3 font-medium sm:px-6">رمزارز</th>
              <th className="px-4 py-3 font-medium">آخرین قیمت</th>
              <th className="px-4 py-3 font-medium">تغییر ۲۴س</th>
              <th className="px-4 py-3 font-medium sm:px-6">حجم ۲۴س</th>
              <th className="px-4 py-3 font-medium sm:px-6">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {markets.map((m) => (
              <tr
                key={m.symbol}
                className="border-b border-white/5 transition hover:bg-white/[0.02]"
              >
                <td className="px-4 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 text-xs font-bold text-amber-400">
                      {m.symbol.slice(0, 2)}
                    </span>
                    <div>
                      <p className="font-medium text-white">{m.name}</p>
                      <p className="text-xs text-zinc-500" dir="ltr">
                        {m.symbol}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium text-white" dir="ltr">
                    {m.price}
                  </p>
                  <p className="text-xs text-zinc-500">{m.unit}</p>
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
                      m.up
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                    dir="ltr"
                  >
                    {m.change}
                  </span>
                </td>
                <td className="px-4 py-4 text-zinc-400">{m.volume}</td>
                <td className="px-4 py-4 sm:px-6">
                  <button
                    type="button"
                    disabled
                    className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 opacity-60"
                  >
                    معامله
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-4 py-3 text-center text-xs text-zinc-600 sm:px-6">
        داده‌های نمایشی — پس از راه‌اندازی به‌صورت زنده به‌روز می‌شود
      </p>
    </div>
  );
}
