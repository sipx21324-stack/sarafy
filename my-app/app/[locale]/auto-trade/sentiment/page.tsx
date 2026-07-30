import type { Metadata } from "next";
import { ServiceLanding } from "../_components/service-landing";

export const metadata: Metadata = {
  title: "تحلیل احساسات | اتو ترید",
  description: "احساسات شبکه‌های اجتماعی",
};

export default function SentimentPage() {
  return (
    <ServiceLanding
      title="تحلیل احساسات شبکه‌های اجتماعی"
      subtitle="Social Sentiment"
      description="اسکریپت‌های پایش توییتر، Reddit و تلگرام عمومی — شاخص fear/greed اختصاصی و ترکیب با سیگنال ML و اتو ترید."
      accent="emerald"
      features={[
        {
          title: "شاخص احساسات",
          description: "مثبت/منفی/خنثی به تفکیک هر coin.",
        },
        {
          title: "ترند هشتگ",
          description: "شناسایی موج‌های FOMO و panic.",
        },
        {
          title: "Whale alerts",
          description: "ادغام با on-chain و social spike.",
        },
        {
          title: "زبان فارسی",
          description: "تحلیل کانال‌های فارسی‌زبان.",
        },
        {
          title: "داشبورد زنده",
          description: "نمودار sentiment در چارت زنده.",
        },
        {
          title: "فیلتر سیگنال",
          description: "عدم خرید در sentiment منفی شدید.",
        },
      ]}
    />
  );
}
