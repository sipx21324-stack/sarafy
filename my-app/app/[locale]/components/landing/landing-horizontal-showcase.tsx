"use client";

import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeftRight,
  Bot,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

const SLIDES: {
  key: string;
  icon: LucideIcon;
  gradient: string;
}[] = [
  { key: "spot", icon: ArrowLeftRight, gradient: "from-cyan-600/30 to-blue-900/20" },
  { key: "futures", icon: Zap, gradient: "from-violet-600/30 to-purple-900/20" },
  { key: "ai", icon: Bot, gradient: "from-fuchsia-600/30 to-pink-900/20" },
  { key: "prop", icon: TrendingUp, gradient: "from-amber-600/25 to-orange-900/20" },
  { key: "dex", icon: Wallet, gradient: "from-sky-600/25 to-indigo-900/20" },
  { key: "agent", icon: Sparkles, gradient: "from-rose-600/25 to-fuchsia-900/20" },
];

/** Horizontal scroll showcase — scrubbed via ScrollTrigger. */
export function LandingHorizontalShowcase() {
  const t = useTranslations("home.landing");
  const tl = t as (key: string) => string;
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track || reduced) return;

      const getScroll = () => track.scrollWidth - window.innerWidth + 64;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.to(track, {
          x: () => -getScroll(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getScroll()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });

      mm.add("(max-width: 767px)", () => {
        track.style.overflowX = "auto";
        track.style.paddingBottom = "1rem";
      });

      gsap.from("[data-showcase-head]", {
        y: 32,
        opacity: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-white/5 bg-zinc-950/80 py-16"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(139,92,246,0.08),transparent_50%)]" />

      <div className="mb-10 px-4 sm:px-6 lg:px-8">
        <div data-showcase-head className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-400/90">
            {t("showcaseEyebrow")}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
            {t("showcaseTitle")}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-500">
            {t("showcaseSubtitle")}
          </p>
        </div>
      </div>

      <div className="overflow-hidden">
        <div
          ref={trackRef}
          className="flex w-max gap-5 px-4 will-change-transform sm:gap-6 sm:px-6 lg:px-8"
        >
          {SLIDES.map((slide) => {
            const Icon = slide.icon;
            return (
              <article
                key={slide.key}
                className="glass-panel glass-shimmer glass-panel-hover group relative h-[340px] w-[min(85vw,380px)] shrink-0 overflow-hidden rounded-3xl sm:h-[380px] sm:w-[420px]"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${slide.gradient} transition duration-500 group-hover:opacity-100`}
                />
                <div className="relative flex h-full flex-col justify-between p-7 sm:p-8">
                  <div>
                    <span className="glass-panel inline-flex h-12 w-12 items-center justify-center rounded-xl transition group-hover:scale-105">
                      <Icon className="h-6 w-6 text-white" aria-hidden />
                    </span>
                    <h3 className="mt-6 text-2xl font-bold text-white">
                      {tl(`showcase_${slide.key}_title`)}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-zinc-400">
                      {tl(`showcase_${slide.key}_desc`)}
                    </p>
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                    {tl(`showcase_${slide.key}_tag`)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
