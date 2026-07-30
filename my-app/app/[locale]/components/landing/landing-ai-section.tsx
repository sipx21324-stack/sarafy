"use client";

import { Link } from "@/i18n/routing";
import { LandingAiNeural } from "@/app/[locale]/components/landing/landing-ai-neural";
import { LandingNeoBackground } from "@/app/[locale]/components/landing/landing-neo-background";
import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

export function LandingAiSection() {
  const t = useTranslations("home.ai");
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const section = sectionRef.current;
      if (!section || reduced) return;

      gsap.from("[data-ai-panel]", {
        clipPath: "inset(0 round 24px)",
        scale: 0.96,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.to("[data-ai-glow]", {
        opacity: 0.9,
        scale: 1.05,
        duration: 3.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="relative overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
      <LandingNeoBackground variant="ai" />
      <LandingAiNeural opacity={0.22} className="z-[1]" />

      <div
        data-ai-panel
        className="glass-panel glass-shimmer glass-panel-hover relative z-10 mx-auto flex max-w-7xl flex-col items-center gap-8 overflow-hidden rounded-3xl p-8 sm:flex-row sm:p-10 lg:p-12"
      >
        <div
          data-ai-glow
          className="ai-ring flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 shadow-lg shadow-fuchsia-500/25"
        >
          <Sparkles className="h-8 w-8 text-white" aria-hidden />
        </div>
        <div className="flex-1 text-center sm:text-start">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-400/90">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-8 text-zinc-400">
            {t("subtitle")}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <Link
            href="/auto-trade"
            className="neo-cta-primary glass-shimmer inline-flex h-11 min-w-[160px] items-center justify-center rounded-xl px-6 text-sm font-semibold text-[#06080d]"
          >
            {t("ctaPrimary")}
          </Link>
          <span className="text-center text-[11px] text-zinc-600 sm:text-end">
            {t("ctaSecondary")}
          </span>
        </div>
      </div>
    </section>
  );
}
