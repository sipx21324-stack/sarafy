export type AutoTradeLink = {
  href: string;
  label: string;
  description?: string;
  group: "core" | "tools" | "integrations" | "services";
};

export const autoTradeNav: AutoTradeLink[] = [
  { href: "/auto-trade", label: "خانه", group: "core" },
  {
    href: "/auto-trade/dashboard",
    label: "داشبورد استراتژی",
    description: "برامپ، API و اجرا",
    group: "core",
  },
  {
    href: "/auto-trade/live",
    label: "چارت زنده",
    description: "ریل‌تایم",
    group: "core",
  },
  {
    href: "/auto-trade/trades",
    label: "سود و معاملات",
    group: "core",
  },
  {
    href: "/auto-trade/signals",
    label: "سیگنال‌ها",
    group: "core",
  },
  {
    href: "/auto-trade/optimize",
    label: "بهینه‌سازی",
    group: "core",
  },
  { href: "/auto-trade/subscribe", label: "اشتراک", group: "core" },
  {
    href: "/auto-trade/copy-trade",
    label: "کپی ترید",
    group: "integrations",
  },
  {
    href: "/auto-trade/telegram",
    label: "ربات تلگرام",
    group: "integrations",
  },
  {
    href: "/auto-trade/strategy-studio",
    label: "استودیو برامپ",
    group: "services",
  },
  { href: "/auto-trade/ml", label: "نیمه‌اتو ML", group: "services" },
  { href: "/auto-trade/journal", label: "ژورنال", group: "tools" },
  { href: "/auto-trade/news", label: "تحلیل اخبار", group: "tools" },
  {
    href: "/auto-trade/sentiment",
    label: "احساسات اجتماعی",
    group: "tools",
  },
];

export const autoTradeProducts = [
  {
    href: "/auto-trade/dashboard",
    title: "داشبورد استراتژی",
    desc: "تعریف استراتژی با برامپ، اتصال API و تحلیل خودکار",
    accent: "amber",
  },
  {
    href: "/auto-trade/live",
    title: "چارت و معاملات زنده",
    desc: "نمایش ریل‌تایم قیمت و تریدهای در حال اجرا",
    accent: "cyan",
  },
  {
    href: "/auto-trade/optimize",
    title: "بهینه‌سازی (بامب)",
    desc: "اجرای batch مانند QuantConnect روی پارامترها",
    accent: "violet",
  },
  {
    href: "/auto-trade/signals",
    title: "سیگنال آینده",
    desc: "تأیید، افزایش حجم یا رد سیگنال",
    accent: "emerald",
  },
  {
    href: "/auto-trade/strategy-studio",
    title: "استودیو برامپ",
    desc: "سرویس نوشتن و بهینه‌سازی استراتژی",
    accent: "amber",
  },
  {
    href: "/auto-trade/ml",
    title: "نیمه‌اتو ML",
    desc: "یادگیری ماشین همراه اتو ترید",
    accent: "rose",
  },
  {
    href: "/auto-trade/copy-trade",
    title: "کپی ترید",
    desc: "کپی معامله‌گران برتر",
    accent: "cyan",
  },
  {
    href: "/auto-trade/telegram",
    title: "تلگرام",
    desc: "هشدار و کنترل از ربات",
    accent: "emerald",
  },
  {
    href: "/auto-trade/journal",
    title: "ژورنال معاملاتی",
    desc: "ثبت و تحلیل عملکرد",
    accent: "violet",
  },
  {
    href: "/auto-trade/news",
    title: "تحلیل اخبار",
    desc: "اسکریپت‌های پردازش خبر",
    accent: "amber",
  },
  {
    href: "/auto-trade/sentiment",
    title: "احساسات شبکه‌ها",
    desc: "تحلیل توییتر و رeddit",
    accent: "rose",
  },
  {
    href: "/auto-trade/subscribe",
    title: "فروش اشتراک",
    desc: "پلن‌های Pro و Enterprise",
    accent: "amber",
  },
] as const;
