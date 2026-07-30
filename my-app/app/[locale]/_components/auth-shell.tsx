"use client";

import { Link } from "@/i18n/routing";
import { ArrowLeft, Coins, LogIn } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  const t = useTranslations("auth");
  const tHeader = useTranslations("header");

  return (
    <main className="exchange-grid-bg flex flex-1 flex-col items-center justify-center px-4 py-12 sm:py-16">
      <div className="mb-8 w-full max-w-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          {t("backHome")}
        </Link>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-80"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-elevated">
              <Coins className="h-4 w-4 text-foreground" strokeWidth={2} aria-hidden />
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">
              {tHeader("brandExchange")}{" "}
              <span className="font-medium text-muted-foreground">Sarafy</span>
            </span>
          </Link>
          <div className="mt-5 flex items-start gap-2.5">
            <LogIn
              className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden
            />
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                {t("title")}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {t("subtitle")}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
