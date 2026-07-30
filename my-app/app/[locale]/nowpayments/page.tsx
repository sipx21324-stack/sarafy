import type { Metadata } from "next";
import { ProductLanding } from "../_components/product-landing";

export const metadata: Metadata = {
  title: "درگاه پرداخت ارزی | NOWPayments — Sarafy",
  description: "درگاه پرداخت رمزارزی NOWPayments — به‌زودی",
};

export default function NowPaymentsPage() {
  return (
    <ProductLanding
      title="درگاه پرداخت ارزی"
      subtitle="NOWPayments"
      accent="emerald"
      description="پذیرش پرداخت با بیت‌کوین، تتر و صدها رمزارز برای کسب‌وکارها — یکپارچه با NOWPayments و زیرساخت Sarafy. به‌زودی راه‌اندازی می‌شود."
    >
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-6 text-center">
        <p className="text-sm text-zinc-400">پشتیبانی از</p>
        <p className="mt-2 text-lg font-medium text-white" dir="ltr">
          BTC · USDT · ETH · TRX · +300 coins
        </p>
      </div>
    </ProductLanding>
  );
}
