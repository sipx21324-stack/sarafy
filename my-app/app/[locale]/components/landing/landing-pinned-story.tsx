"use client";

import { LandingNeoBackground } from "@/app/[locale]/components/landing/landing-neo-background";
import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeftRight, Bot, Sparkles, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

const STEPS = [
  { key: "step1", icon: ArrowLeftRight, accent: "from-cyan-500 to-blue-600" },
  { key: "step2", icon: Sparkles, accent: "from-fuchsia-500 to-violet-600" },
  { key: "step3", icon: TrendingUp, accent: "from-amber-500 to-orange-600" },
] as const;

/**
 * Pinned storytelling — 3 panels crossfade while user scrolls through pin.
 */
export function LandingPinnedStory() {
  const t = useTranslations("home.landing");
  const wrapRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wrap = wrapRef.current;
      const pin = pinRef.current;
      if (!wrap || !pin || reduced) return;

      const panels = gsap.utils.toArray<HTMLElement>("[data-story-panel]");
      const progress = gsap.utils.toArray<HTMLElement>("[data-story-progress]");

      gsap.set(panels.slice(1), { autoAlpha: 0, y: 40 });
      gsap.set(progress, { scaleX: 0, transformOrigin: "left center" });

      const master = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: "top top",
          end: "+=140%",
          pin: pin,
          scrub: 0.8,
          anticipatePin: 1,
        },
      });

      panels.forEach((panel, i) => {
        if (i === 0) return;
        master
          .to(panels[i - 1], { autoAlpha: 0, y: -30, duration: 1 }, i)
          .to(panel, { autoAlpha: 1, y: 0, duration: 1 }, i)
          .to(
            progress[i - 1],
            { scaleX: 1, duration: 0.5 },
            i - 0.5,
          )
          .to(progress[i], { scaleX: 1, duration: 0.5 }, i);
      });

      gsap.from("[data-story-headline]", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        scrollTrigger: {
          trigger: wrap,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: wrapRef },
  );

  return (
    <div ref={wrapRef} className="relative overflow-hidden bg-background">
      <LandingNeoBackground variant="section" className="opacity-60" />
      <div
        ref={pinRef}
        className="relative z-10 flex min-h-[100svh] flex-col justify-center px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div data-story-headline className="mb-12 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-500/80">
              {t("pinnedEyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              {t("pinnedTitle")}
            </h2>
          </div>

          <div className="mb-8 flex gap-2">
            {STEPS.map((s, i) => (
              <div
                key={s.key}
                className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  data-story-progress
                  className={`h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r ${s.accent}`}
                  style={{ transformOrigin: "left center" }}
                />
              </div>
            ))}
          </div>

          <div className="relative min-h-[280px] sm:min-h-[320px]">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <article
                  key={s.key}
                  data-story-panel
                  className="absolute inset-0 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]"
                >
                  <div>
                    <div
                      className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${s.accent} shadow-lg`}
                    >
                      <Icon className="h-7 w-7 text-white" aria-hidden />
                    </div>
                    <h3 className="text-2xl font-bold text-white sm:text-3xl">
                      {t(`${s.key}Title`)}
                    </h3>
                    <p className="mt-4 max-w-lg text-base leading-8 text-zinc-400">
                      {t(`${s.key}Desc`)}
                    </p>
                  </div>
                  <div className="relative hidden overflow-hidden rounded-2xl lg:block">
                    <div className="glass-panel glass-shimmer relative p-8">
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${s.accent} opacity-10`}
                      />
                    <div className="relative space-y-4">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Bot className="h-4 w-4" aria-hidden />
                        <span>0{i + 1} — Sarafy</span>
                      </div>
                      <p className="text-lg font-medium text-zinc-200">
                        {t(`${s.key}Highlight`)}
                      </p>
                      <div className="h-px bg-white/10" />
                      <p className="text-sm text-zinc-500">{t(`${s.key}Meta`)}</p>
                    </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
