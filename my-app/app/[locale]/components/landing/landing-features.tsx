"use client";

import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeftRight,
  Bot,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

const PILLARS: {
  titleKey: string;
  descKey: string;
  icon: LucideIcon;
  color: string;
}[] = [
  {
    titleKey: "pillarTradeTitle",
    descKey: "pillarTradeDesc",
    icon: ArrowLeftRight,
    color: "from-cyan-500 to-blue-600",
  },
  {
    titleKey: "pillarAiTitle",
    descKey: "pillarAiDesc",
    icon: Sparkles,
    color: "from-fuchsia-500 to-violet-600",
  },
  {
    titleKey: "pillarPropTitle",
    descKey: "pillarPropDesc",
    icon: TrendingUp,
    color: "from-amber-500 to-orange-600",
  },
  {
    titleKey: "pillarSecurityTitle",
    descKey: "pillarSecurityDesc",
    icon: Bot,
    color: "from-emerald-500 to-teal-600",
  },
];

export function LandingFeatures() {
  const t = useTranslations("home");
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const section = sectionRef.current;
      if (!section || reduced) return;

      gsap.from("[data-features-head]", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from("[data-feature-card]", {
        y: 48,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-features-grid]",
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="features"
      className="border-b border-white/5 bg-zinc-950/60 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div data-features-head className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            {t("featuresEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            {t("featuresTitle")}
          </h2>
          <p className="mt-3 text-zinc-500">{t("featuresSubtitle")}</p>
        </div>

        <div
          data-features-grid
          className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {PILLARS.map((f) => {
            const Icon = f.icon;
            return (
              <article
                key={f.titleKey}
                data-feature-card
                className="glass-panel glass-shimmer glass-panel-hover group rounded-2xl p-6"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} shadow-lg transition group-hover:scale-105`}
                  aria-hidden
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  {t(f.titleKey as "pillarTradeTitle")}
                </h3>
                <p className="mt-2 text-sm leading-7 text-zinc-500">
                  {t(f.descKey as "pillarTradeDesc")}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
