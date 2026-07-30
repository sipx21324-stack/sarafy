"use client";

import { FuturesTradingDesk } from "@/app/[locale]/components/futures/futures-trading-desk";
import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import { getAuthToken } from "@/lib/api";
import { Link, useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function FuturesClient() {
  const t = useTranslations("futures");
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth?next=/futures");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <ExchangeHeader />
        <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
          {t("loading")}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground">
      <ExchangeHeader />

      <div className="flex min-h-0 flex-1 flex-col px-2 py-2 sm:px-3">
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <div>
            <h1 className="text-sm font-semibold text-white">{t("title")}</h1>
            <p className="text-xs text-zinc-500">{t("subtitle")}</p>
          </div>
          <Link href="/spot" className="text-xs text-cyan-400 hover:underline">
            {t("goSpot")}
          </Link>
        </div>

        <FuturesTradingDesk />
      </div>
    </div>
  );
}
