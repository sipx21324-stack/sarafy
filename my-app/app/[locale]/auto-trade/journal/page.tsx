import type { Metadata } from "next";
import { ServiceLanding } from "../_components/service-landing";

export const metadata: Metadata = {
  title: "ژورنال معاملاتی | اتو ترید",
  description: "ثبت و تحلیل ژورنال معاملات",
};

export default function JournalPage() {
  return (
    <ServiceLanding
      title="ژورنال معاملاتی"
      subtitle="Trading Journal Scripts"
      description="اسکریپت‌های ثبت خودکار هر معامله، احساس، دلیل ورود/خروج و گزارش هفتگی — برای بهبود عملکرد و همگام با داشبورد اتو ترید."
      accent="violet"
      features={[
        {
          title: "ثبت خودکار",
          description: "همگام با تریدهای اجراشده توسط ربات.",
        },
        {
          title: "برچسب و دسته",
          description: "استراتژی، جفت ارز، تایم‌فریم و نتیجه.",
        },
        {
          title: "یادداشت صوتی/متنی",
          description: "ضمیمه توضیح قبل و بعد از معامله.",
        },
        {
          title: "گزارش PDF",
          description: "خلاصه هفتگی PnL و اشتباهات تکراری.",
        },
        {
          title: "تحلیل رفتاری",
          description: "شناسایی overtrading و انحراف از پلن.",
        },
        {
          title: "API خروجی",
          description: "export به Excel و Notion.",
        },
      ]}
    />
  );
}
