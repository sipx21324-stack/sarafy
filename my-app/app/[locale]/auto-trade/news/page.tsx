import type { Metadata } from "next";
import { ServiceLanding } from "../_components/service-landing";

export const metadata: Metadata = {
  title: "تحلیل اخبار | اتو ترید",
  description: "اسکریپت پردازش اخبار رمزارز",
};

export default function NewsPage() {
  return (
    <ServiceLanding
      title="تحلیل اخبار"
      subtitle="News Analysis Pipeline"
      description="اسکریپت‌های ingest خبر از منابع معتبر، خلاصه‌سازی با NLP، امتیاز تأثیر بر دارایی و فید به موتور سیگنال اتو ترید."
      accent="cyan"
      features={[
        {
          title: "جمع‌آوری خبر",
          description: "RSS، CoinDesk، توییت رسمی پروژه‌ها.",
        },
        {
          title: "خلاصه فارسی",
          description: "خلاصه رویداد در چند جمله برای تریدر.",
        },
        {
          title: "امتیاز تأثیر",
          description: "۱ تا ۱۰ روی BTC، ETH و alt مشخص.",
        },
        {
          title: "فیلتر نویز",
          description: "حذف شایعه و منابع غیرمعتبر.",
        },
        {
          title: "هشدار فوری",
          description: "push و تلگرام برای خبر با impact بالا.",
        },
        {
          title: "ورودی استراتژی",
          description: "توقف موقت ربات در رویداد پرریسک.",
        },
      ]}
    />
  );
}
