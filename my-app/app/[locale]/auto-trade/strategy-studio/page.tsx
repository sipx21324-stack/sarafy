import type { Metadata } from "next";
import { ServiceLanding } from "../_components/service-landing";

export const metadata: Metadata = {
  title: "استودیو برامپ استراتژی | اتو ترید",
  description: "سرویس نوشتن و بهینه‌سازی استراتژی با هوش مصنوعی",
};

export default function StrategyStudioPage() {
  return (
    <ServiceLanding
      title="استودیو برامپ استراتژی"
      subtitle="Strategy Studio · Prompt Engineering"
      description="سرویس اختصاصی Sarafy برای تبدیل ایده معاملاتی به استراتژی قابل اجرا: نوشتن برامپ، اتصال به API تحلیل، پیشنهاد پارامتر و ارسال به موتور بهینه‌سازی و اتو ترید."
      accent="amber"
      features={[
        {
          title: "برامپ به کد/قوانین",
          description:
            "تبدیل زبان طبیعی به قوانین معاملاتی و پارامترهای قابل بک‌تست.",
        },
        {
          title: "بهینه‌سازی خودکار",
          description:
            "پس از تعریف، ارسال مستقیم به بامب بهینه‌سازی با محدوده پارامتر.",
        },
        {
          title: "نسخه‌بندی استراتژی",
          description: "ذخیره نسخه‌های قبلی و مقایسه عملکرد.",
        },
        {
          title: "اتصال API",
          description:
            "یکپارچه با Sarafy Exchange، Binance و webhook TradingView.",
        },
        {
          title: "بازبینی ریسک",
          description: "تحلیل drawdown و VaR قبل از اجرای زنده.",
        },
        {
          title: "همکاری تیمی",
          description: "اشتراک استراتژی در پلن Enterprise.",
        },
      ]}
    />
  );
}
