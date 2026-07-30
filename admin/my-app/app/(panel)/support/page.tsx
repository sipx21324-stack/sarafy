import { Suspense } from "react";
import { SupportClient } from "./support-client";

export default function SupportPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">در حال بارگذاری تیکت‌ها…</p>
      }
    >
      <SupportClient />
    </Suspense>
  );
}
