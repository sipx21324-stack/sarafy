import type { Metadata } from "next";
import { SibCoinLanding } from "./sib-coin-landing";

export const metadata: Metadata = {
  title: "سیب کوین (SIB) | Drop و Whitepaper | Sarafy",
  description:
    "عرضه سیب کوین تا ۱۵ روز دیگر — کمپین Dropship، Community Drop ۱۵٪، whitepaper و لیستینگ اسپات Sarafy",
  openGraph: {
    title: "سیب کوین SIB — عرضه ۱۵ روز دیگر",
    description: "توکن بومی Sarafy — Drop، استیکینگ و تخفیف کارمزد",
  },
};

export default function SibCoinPage() {
  return <SibCoinLanding />;
}
