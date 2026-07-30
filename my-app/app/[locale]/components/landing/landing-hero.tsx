"use client";

import { Link } from "@/i18n/routing";
import { LandingAiNeural } from "@/app/[locale]/components/landing/landing-ai-neural";
import { LandingAiSignals } from "@/app/[locale]/components/landing/landing-ai-signals";
import { LandingHeroMorph } from "@/app/[locale]/components/landing/landing-hero-morph";
import { LandingHeroTerminal } from "@/app/[locale]/components/landing/landing-hero-terminal";
import { LandingHeroVideo } from "@/app/[locale]/components/landing/landing-hero-video";
import { LandingNeoBackground } from "@/app/[locale]/components/landing/landing-neo-background";
import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeftRight,
  ArrowDown,
  Bot,
  Sparkles,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

export function LandingHero() {
  const t = useTranslations("home");
  const sectionRef = useRef<HTMLElement>(null);
  const titleWords = splitWords(t("heroTitle"));

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const scope = sectionRef.current;
      if (!scope || reduced) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from("[data-hero-badge]", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
      })
        .from(
          "[data-hero-word]",
          { yPercent: 110, opacity: 0, duration: 0.85, stagger: 0.06 },
          "-=0.35",
        )
        .from(
          "[data-hero-brand]",
          { yPercent: 110, opacity: 0, duration: 0.9 },
          "-=0.5",
        )
        .from("[data-hero-sub]", { y: 20, opacity: 0, duration: 0.8 }, "-=0.55")
        .from(
          "[data-hero-cta]",
          { y: 16, opacity: 0, duration: 0.6, stagger: 0.1 },
          "-=0.45",
        )
        .from("[data-hero-visual-wrap]", { y: 48, opacity: 0, duration: 1 }, "-=0.5")
        .from("[data-hero-scroll]", { opacity: 0, y: 8, duration: 0.6 }, "-=0.2");

      gsap.to("[data-hero-parallax]", {
        y: 100,
        ease: "none",
        scrollTrigger: {
          trigger: scope,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });
      gsap.to("[data-hero-visual-wrap]", {
        y: 50,
        scale: 0.96,
        opacity: 0.75,
        ease: "none",
        scrollTrigger: {
          trigger: scope,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      gsap.to("[data-hero-glass-float]", {
        y: -8,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: sectionRef },
  );

  const stats = [
    { value: "300+", label: t("statCrypto"), accent: "text-cyan-400" },
    { value: "24/7", label: t("statSupport"), accent: "text-emerald-400" },
    { value: "0.1%", label: t("statFee"), accent: "text-amber-400" },
    { value: "AI+", label: t("statAi"), accent: "text-fuchsia-400" },
  ];

  return (
    <section
      ref={sectionRef}
      className="landing-hero relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-b border-white/[0.06]"
    >
      <LandingHeroVideo />
      <div data-hero-parallax className="absolute inset-0">
        <LandingNeoBackground variant="hero" />
        <LandingAiNeural opacity={0.28} className="mix-blend-screen" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-hero-badge
                className="glass-badge glass-shimmer ai-ring inline-flex items-center gap-2 rounded-full border-emerald-500/25 px-3 py-1 text-xs font-semibold text-emerald-300"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                {t("heroBadgeLive")}
              </span>
              <span
                data-hero-badge
                className="glass-badge glass-shimmer inline-flex items-center gap-1.5 rounded-full border-fuchsia-500/25 px-3 py-1 text-xs font-medium text-fuchsia-300"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {t("heroBadgeAi")}
              </span>
            </div>

            <h1 className="mt-8 text-[clamp(2.25rem,6vw,4.75rem)] font-bold leading-[1.06] tracking-[-0.02em] text-white">
              {titleWords.map((word, i) => (
                <span
                  key={`${word}-${i}`}
                  className="me-[0.28em] inline-block overflow-hidden align-bottom"
                >
                  <span data-hero-word className="inline-block">
                    {word}
                  </span>
                </span>
              ))}{" "}
              <span className="inline-block overflow-hidden align-bottom">
                <span
                  data-hero-brand
                  className="inline-block bg-gradient-to-l from-amber-300 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent"
                >
                  Sarafy
                </span>
              </span>
            </h1>

            <p
              data-hero-sub
              className="mt-6 max-w-xl text-base leading-8 text-zinc-400 sm:text-lg"
            >
              {t("heroSubtitle")}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                data-hero-cta
                href="/spot"
                className="neo-cta-primary inline-flex h-12 min-w-[168px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold text-[#06080d]"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden />
                {t("ctaSpot")}
              </Link>
              <Link
                data-hero-cta
                href="/futures"
                className="glass-cta-secondary glass-shimmer inline-flex h-12 min-w-[168px] items-center justify-center gap-2 rounded-xl border-violet-500/30 px-6 text-sm font-semibold text-violet-100 hover:border-violet-400/40 hover:bg-violet-500/10"
              >
                <Zap className="h-4 w-4" aria-hidden />
                {t("ctaFutures")}
              </Link>
              <Link
                data-hero-cta
                href="/auto-trade"
                className="glass-cta-secondary glass-shimmer inline-flex h-12 min-w-[168px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-medium text-white"
              >
                <Bot className="h-4 w-4 text-fuchsia-400" aria-hidden />
                {t("ctaAi")}
              </Link>
            </div>
          </div>

          <div
            data-hero-visual-wrap
            data-hero-glass-float
            className="relative z-10 min-h-[320px]"
          >
            <LandingAiSignals />
            <LandingHeroMorph />
            <div className="relative">
              <LandingHeroTerminal stats={stats} />
            </div>
          </div>
        </div>
      </div>

      <div
        data-hero-scroll
        className="pointer-events-none absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-zinc-500"
      >
        <span className="text-[10px] uppercase tracking-[0.25em]">
          {t("landing.scrollHint")}
        </span>
        <ArrowDown className="h-4 w-4 animate-bounce opacity-70" aria-hidden />
      </div>
    </section>
  );
}
