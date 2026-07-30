"use client";

import { FuturesTradingDesk } from "@/app/[locale]/components/futures/futures-trading-desk";
import { DemoAccountsPanel } from "@/app/[locale]/practice/demo-accounts-panel";
import type { DemoAccount } from "@/lib/demo-accounts";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function PracticeClient() {
  const t = useTranslations("practice");
  const [activeDemoAccount, setActiveDemoAccount] = useState<DemoAccount | null>(
    null,
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground">
      <div className="flex min-h-0 flex-1 gap-0 lg:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2 border-b border-border px-3 py-1.5 text-xs">
            <span className="font-semibold text-foreground">{t("title")}</span>
            <span className="rounded bg-emerald-600/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              {t("badge")}
            </span>
            {activeDemoAccount ? (
              <span className="text-muted-foreground">
                {activeDemoAccount.projectName}
              </span>
            ) : (
              <span className="text-muted-foreground">{t("selectAccountHint")}</span>
            )}
          </div>

          <FuturesTradingDesk
            key={activeDemoAccount?.id ?? "default-demo"}
            variant="practice"
            demoAccountId={activeDemoAccount?.id}
            initialMarginUsdt={activeDemoAccount?.balanceUsdt}
          />
        </div>

        <DemoAccountsPanel onActiveChange={setActiveDemoAccount} />
      </div>
    </div>
  );
}
