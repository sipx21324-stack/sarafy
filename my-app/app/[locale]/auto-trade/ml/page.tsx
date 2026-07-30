import type { Metadata } from "next";
import { ServiceLanding } from "../_components/service-landing";

export const metadata: Metadata = {
  title: "نیمه‌اتو ML | اتو ترید",
  description: "یادگیری ماشین همراه اتو ترید",
};

export default function MlPage() {
  return (
    <ServiceLanding
      title="نیمه‌اتو ترید با یادگیری ماشین"
      subtitle="Semi-Auto · Machine Learning"
      description="لایه ML روی موتور اتو ترید: مدل پیش‌بینی قیمت و احتمال سیگنال، با تأیید انسانی قبل از اجرا — بین اتو کامل و معامله دستی."
      accent="rose"
      ctaHref="/auto-trade/signals"
      ctaLabel="مدیریت سیگنال‌ها"
      features={[
        {
          title: "مدل‌های پیش‌بینی",
          description: "LSTM، Transformer و ensemble روی داده Sarafy.",
        },
        {
          title: "نیمه‌اتو",
          description:
            "مدل سیگنال می‌دهد؛ کاربر تأیید، افزایش حجم یا رد می‌کند.",
        },
        {
          title: "آموزش دوره‌ای",
          description: "retrain خودکار با داده جدید بازار.",
        },
        {
          title: "Feature Store",
          description: "ویژگی‌های تکنیکال، on-chain و احساسات.",
        },
        {
          title: "ارزیابی مدل",
          description: "متریک Sharpe، accuracy و drift detection.",
        },
        {
          title: "اتصال به اتو ترید",
          description: "خروجی ML مستقیم به موتور اجرا و ریسک.",
        },
      ]}
    />
  );
}
