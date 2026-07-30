"use client";

import { ExchangeHeader } from "@/app/[locale]/components/exchange-header";
import { Link } from "@/i18n/routing";
import { LineChart } from "lucide-react";
import { useTranslations } from "next-intl";

export function PropClient() {
  const t = useTranslations("prop");

  const features = [
    { title: t("feature1Title"), desc: t("feature1Desc") },
    { title: t("feature2Title"), desc: t("feature2Desc") },
    { title: t("feature3Title"), desc: t("feature3Desc") },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ExchangeHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="rounded-3xl border border-amber-500/25 bg-gradient-to-l from-amber-500/10 to-transparent p-8 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400">
            <LineChart className="h-3.5 w-3.5 text-amber-400" aria-hidden />
            {t("subtitle")}
          </span>
          <h1 className="mt-4 text-3xl font-bold text-white">{t("title")}</h1>
          <p className="mt-4 max-w-2xl leading-8 text-zinc-400">{t("description")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="inline-flex h-11 cursor-not-allowed items-center rounded-full bg-amber-500/20 px-6 text-sm font-semibold text-amber-200/80">
              {t("cta")} — {t("ctaSoon")}
            </span>
            <Link
              href="/practice"
              className="inline-flex h-11 items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-6 text-sm font-medium text-emerald-300 hover:bg-emerald-500/15"
            >
              {t("practiceLink")}
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {features.map((f) => (
            <article
              key={f.title}
              className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6"
            >
              <h2 className="font-semibold text-white">{f.title}</h2>
              <p className="mt-2 text-sm leading-7 text-zinc-500">{f.desc}</p>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
