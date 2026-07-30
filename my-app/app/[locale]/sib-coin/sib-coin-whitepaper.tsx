const tokenomics = [
  { label: "Community Drop", pct: 15, color: "bg-rose-500" },
  { label: "اکوسیستم و توسعه", pct: 25, color: "bg-amber-500" },
  { label: "نقدینگی (DEX/CEX)", pct: 20, color: "bg-cyan-500" },
  { label: "خزانه Sarafy", pct: 15, color: "bg-violet-500" },
  { label: "تیم و مشاوران", pct: 15, color: "bg-slate-500" },
  { label: "مارکتینگ و شراکت", pct: 10, color: "bg-emerald-500" },
];

const roadmap = [
  {
    phase: "فاز ۰ — Drop",
    when: "هم‌اکنون تا TGE",
    items: [
      "پیش‌ثبت‌نام و رزرو سهم Drop",
      "کمپین معرف (Referral) با بوست ۵٪",
      "انتشار whitepaper و شفاف‌سازی توکنومیک",
    ],
  },
  {
    phase: "فاز ۱ — TGE",
    when: "روز عرضه (۱۵ روز)",
    items: [
      "لیستینگ جفت SIB/USDT در اسپات Sarafy",
      "توزیع Drop به کیف‌های واجد شرایط",
      "فعال‌سازی تخفیف کارمزد با SIB",
    ],
  },
  {
    phase: "فاز ۲ — رشد",
    when: "ماه اول پس از TGE",
    items: [
      "استیکینگ SIB و پاداش کارمزد",
      "ادغام با Sib Wallet و Sib Pay",
      "رأی‌گیری اولین پیشنهاد DAO",
    ],
  },
  {
    phase: "فاز ۳ — گسترش",
    when: "Q3 2026",
    items: [
      "پل بین‌زنجیره‌ای و لیستینگ خارجی",
      "برنامه وفاداری تاجر (Merchant)",
      "سوزاندن دوره‌ای از درآمد کارمزد",
    ],
  },
];

export function SibCoinWhitepaper() {
  return (
    <div className="space-y-16">
      <section id="summary" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-white">خلاصه اجرایی</h2>
        <div className="mt-4 space-y-4 text-sm leading-8 text-zinc-400">
          <p>
            <strong className="text-rose-300">سیب کوین (SIB)</strong> توکن
            کاربردی اکوسیستم Sarafy است — صرافی، کیف Sib، درگاه Sib Pay و
            سرویس‌های معامله‌گری. هدف، هم‌راستا کردن انگیزه کاربران، نقدینگی
            اسپات و درآمد پلتفرم در یک دارایی بومی است که{" "}
            <em>کارمزد کمتر، دسترسی زودتر و مشارکت در حاکمیت</em> را پاداش
            می‌دهد.
          </p>
          <p>
            عرضه کل ثابت:{" "}
            <span className="font-semibold text-white" dir="ltr">
              1,000,000,000 SIB
            </span>
            . شبکه اولیه:{" "}
            <span className="text-zinc-300">TRC-20 (Tron)</span> با برداشت/واریز
            از کیف پول Sarafy؛ پل به BEP-20 در نقشه راه فاز ۳.
          </p>
        </div>
      </section>

      <section id="problem" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-white">مسئله و راه‌حل</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
            <h3 className="font-semibold text-red-300">چالش</h3>
            <ul className="mt-3 list-disc space-y-2 pr-4 text-sm leading-7 text-zinc-400">
              <li>پراکندگی پاداش بین صرافی‌های مختلف</li>
              <li>کارمزد بالا برای معامله‌گر خرد</li>
              <li>عدم شفافیت در توکن‌های پرهیاهو بدون کاربرد واقعی</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
            <h3 className="font-semibold text-emerald-300">راه‌حل SIB</h3>
            <ul className="mt-3 list-disc space-y-2 pr-4 text-sm leading-7 text-zinc-400">
              <li>توکن متصل به کارمزد، استیکینگ و خدمات واقعی Sarafy</li>
              <li>Drop منظم و شفاف برای جامعه اولیه</li>
              <li>حاکمیت تدریجی روی لیستینگ و تخصیص خزانه</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="utility" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-white">کاربرد توکن (Utility)</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "تخفیف کارمزد",
              desc: "تا ۴۰٪ کاهش کارمزد اسپات با نگه‌داری SIB",
            },
            {
              title: "استیکینگ",
              desc: "پاداش SIB و USDT از درآمد کارمزد پلتفرم",
            },
            {
              title: "حاکمیت",
              desc: "رأی روی جفت‌های جدید و برنامه‌های مارکتینگ",
            },
            {
              title: "Sib Pay",
              desc: "تسویه تاجر و کش‌بک خرید با SIB",
            },
            {
              title: "دسترسی VIP",
              desc: "صف اول IEO و سرویس Auto-Trade",
            },
            {
              title: "سوزاندن",
              desc: "۲۰٪ کارمزد اسپات SIB برای buyback & burn",
            },
          ].map((u) => (
            <div
              key={u.title}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <h3 className="font-semibold text-rose-200">{u.title}</h3>
              <p className="mt-2 text-xs leading-6 text-zinc-500">{u.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="tokenomics" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-white">توکنومیک</h2>
        <p className="mt-2 text-sm text-zinc-500">
          عرضه کل: ۱ میلیارد SIB — بدون تورم (mint ثابت پس از TGE)
        </p>
        <div className="mt-6 flex h-4 overflow-hidden rounded-full">
          {tokenomics.map((t) => (
            <div
              key={t.label}
              className={`${t.color} transition-all`}
              style={{ width: `${t.pct}%` }}
              title={`${t.label} ${t.pct}%`}
            />
          ))}
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {tokenomics.map((t) => (
            <li
              key={t.label}
              className="flex items-center justify-between rounded-lg border border-white/5 bg-black/20 px-4 py-2 text-sm"
            >
              <span className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${t.color}`} />
                <span className="text-zinc-300">{t.label}</span>
              </span>
              <span className="font-mono text-rose-300" dir="ltr">
                {t.pct}%
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-7 text-zinc-400">
          <strong className="text-amber-300">وستینگ تیم:</strong> Cliff ۶ ماهه،
          سپس آزادسازی خطی ۲۴ ماه. نقدینگی: ۵۰٪ در TGE، ۵۰٪ قفل LP ۱۲ ماه.
        </div>
      </section>

      <section id="drop" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-white">کمپین Drop (Dropship)</h2>
        <p className="mt-3 text-sm leading-8 text-zinc-400">
          مدل «Dropship» یعنی توزیع مستقیم SIB به کیف Sarafy کاربران واجد شرایط —
          بدون فروش خصوصی پرحجم به نهنگ‌ها. سقف کل Drop:{" "}
          <strong className="text-white">۱۵۰ میلیون SIB</strong> (۱۵٪ عرضه).
        </p>
        <table className="mt-6 w-full overflow-hidden rounded-xl border border-white/10 text-sm">
          <thead className="bg-white/5 text-zinc-400">
            <tr>
              <th className="px-4 py-3 text-right font-medium">سطح</th>
              <th className="px-4 py-3 text-right font-medium">شرط</th>
              <th className="px-4 py-3 text-left font-medium" dir="ltr">
                سهم تقریبی
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-zinc-300">
            <tr>
              <td className="px-4 py-3">پایه</td>
              <td className="px-4 py-3">ثبت‌نام + KYC سطح ۱</td>
              <td className="px-4 py-3 text-left" dir="ltr">
                500 SIB
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3">فعال</td>
              <td className="px-4 py-3">۱ معامله اسپات قبل از TGE</td>
              <td className="px-4 py-3 text-left" dir="ltr">
                +1,500 SIB
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3">معرف</td>
              <td className="px-4 py-3">هر دعوت تأییدشده</td>
              <td className="px-4 py-3 text-left" dir="ltr">
                +200 SIB
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3">VIP Drop</td>
              <td className="px-4 py-3">حجم ۱۰M تومان در ۳۰ روز</td>
              <td className="px-4 py-3 text-left" dir="ltr">
                تا 25,000 SIB
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section id="roadmap" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-white">نقشه راه</h2>
        <div className="mt-8 space-y-6">
          {roadmap.map((r, i) => (
            <div key={r.phase} className="relative pr-8">
              {i < roadmap.length - 1 && (
                <span className="absolute right-[11px] top-8 h-[calc(100%+8px)] w-px bg-rose-500/30" />
              )}
              <span className="absolute right-0 top-1 flex h-6 w-6 items-center justify-center rounded-full border border-rose-500/50 bg-rose-500/20 text-[10px] font-bold text-rose-300">
                {i + 1}
              </span>
              <h3 className="font-semibold text-white">{r.phase}</h3>
              <p className="text-xs text-rose-400/90">{r.when}</p>
              <ul className="mt-2 list-disc space-y-1 pr-4 text-sm text-zinc-500">
                {r.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="legal" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-white">سلب مسئولیت</h2>
        <p className="mt-4 text-xs leading-7 text-zinc-600">
          SIB یک ابزار کاربردی اکوسیستم Sarafy است و جایگزین اوراق بهادار، سهام
          یا توصیه سرمایه‌گذاری نیست. ارزش توکن می‌تواند نوسان شدید داشته باشد.
          مشارکت در Drop مشروط به قوانین محلی و تکمیل KYC است. اطلاعات این
          whitepaper ممکن است قبل از TGE به‌روزرسانی شود.
        </p>
      </section>
    </div>
  );
}
