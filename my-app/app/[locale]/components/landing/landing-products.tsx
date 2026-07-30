"use client";

import { Link } from "@/i18n/routing";
import { LandingNeoBackground } from "@/app/[locale]/components/landing/landing-neo-background";
import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeftRight,
  Bot,
  ChevronRight,
  LineChart,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

const PRODUCTS: {
  key: string;
  href?: string;
  soon?: boolean;
  icon: LucideIcon;
  gradient: string;
}[] = [
  {
    key: "spot",
    href: "/spot",
    icon: ArrowLeftRight,
    gradient: "from-cyan-500/20 to-blue-600/10",
  },
  {
    key: "futures",
    href: "/futures",
    icon: Zap,
    gradient: "from-violet-500/20 to-purple-600/10",
  },
  { key: "prop", soon: true, icon: LineChart, gradient: "from-amber-500/15 to-orange-600/10" },
  { key: "forex", soon: true, icon: TrendingUp, gradient: "from-emerald-500/15 to-teal-600/10" },
  { key: "dex", soon: true, icon: Wallet, gradient: "from-sky-500/15 to-indigo-600/10" },
  { key: "aiAgent", soon: true, icon: Sparkles, gradient: "from-fuchsia-500/20 to-pink-600/10" },
];

export function LandingProducts() {
  const t = useTranslations("home.products");
  const tp = t as (key: string) => string;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const section = sectionRef.current;
      if (!section || reduced) return;

      gsap.from("[data-products-head]", {
        clipPath: "inset(0 100% 0 0)",
        opacity: 0,
        duration: 1,
        ease: "power3.inOut",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from("[data-product-card]", {
        y: 56,
        opacity: 0,
        rotateX: 8,
        transformPerspective: 800,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-products-grid]",
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.to("[data-product-card]", {
        y: -4,
        duration: 2.8,
        stagger: { each: 0.2, from: "random", repeat: -1, yoyo: true },
        ease: "sine.inOut",
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative border-b border-white/5 bg-background px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="relative mx-auto max-w-7xl">
        <div
          data-products-head
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-500/80">
              {t("eyebrow")}
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-500">
              {t("subtitle")}
            </p>
          </div>
          <Link
            href="/auto-trade"
            className="inline-flex items-center gap-1.5 text-sm text-cyan-400 transition hover:text-cyan-300"
          >
            <Bot className="h-4 w-4" aria-hidden />
            {t("aiCta")}
            <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </Link>
        </div>

        <div
          data-products-grid
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {PRODUCTS.map((p) => {
            const Icon = p.icon;
            const card = (
              <article
                data-product-card
                className="glass-panel glass-shimmer glass-panel-hover group relative overflow-hidden rounded-2xl p-5"
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${p.gradient}`}
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <span className="glass-panel flex h-11 w-11 items-center justify-center rounded-xl transition group-hover:scale-105">
                      <Icon className="h-5 w-5 text-white" aria-hidden />
                    </span>
                    <span
                      className={`glass-chip rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                        p.soon ? "text-amber-400" : "text-emerald-400"
                      }`}
                    >
                      {p.soon ? t("soon") : t("live")}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    {tp(`${p.key}Title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-500">
                    {tp(`${p.key}Desc`)}
                  </p>
                </div>
              </article>
            );
            if (p.soon || !p.href) {
              return <div key={p.key}>{card}</div>;
            }
            return (
              <Link key={p.key} href={p.href} className="block">
                {card}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
