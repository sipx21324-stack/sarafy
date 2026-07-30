import type { Metadata } from "next";
import { AutoTradeLanding } from "./auto-trade-landing";

export const metadata: Metadata = {
  title: "اتو ترید | Sarafy — کوانت و ML",
  description:
    "استراتژی با برامپ، بهینه‌سازی بامب، سیگنال، کپی ترید، تلگرام و اسکریپت‌های تحلیل.",
};

export default function AutoTradePage() {
  return <AutoTradeLanding />;
}
