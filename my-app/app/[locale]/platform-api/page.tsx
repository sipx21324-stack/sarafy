import type { Metadata } from "next";
import { ProductLanding } from "../_components/product-landing";

export const metadata: Metadata = {
  title: "API | Sarafy",
  description: "API معاملاتی و کیف پول — به‌زودی",
};

export default function PlatformApiPage() {
  return (
    <ProductLanding
      title="API پلتفرم"
      subtitle="Developer API"
      accent="cyan"
      description="دسترسی برنامه‌نویسی به بازارها، کیف پول، سفارش‌گذاری و وب‌هوک‌ها برای ساخت اپلیکیشن و سرویس‌های شخص ثالث. مستندات به‌زودی منتشر می‌شود."
    >
      <div className="rounded-xl border border-white/10 bg-zinc-950 p-5 font-mono text-sm text-zinc-500" dir="ltr">
        <p>GET /api/v1/markets</p>
        <p className="mt-2">POST /api/v1/orders</p>
        <p className="mt-2">GET /api/v1/wallet/balance</p>
        <p className="mt-4 text-xs text-zinc-600">// Sandbox — coming soon</p>
      </div>
    </ProductLanding>
  );
}
