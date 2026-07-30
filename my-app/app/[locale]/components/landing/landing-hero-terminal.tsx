"use client";

import { LandingAiNeural } from "@/app/[locale]/components/landing/landing-ai-neural";
import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

const CANDLES = [
  { x: 0, h: 42, bull: true },
  { x: 1, h: 28, bull: false },
  { x: 2, h: 55, bull: true },
  { x: 3, h: 36, bull: true },
  { x: 4, h: 48, bull: false },
  { x: 5, h: 62, bull: true },
  { x: 6, h: 38, bull: false },
  { x: 7, h: 52, bull: true },
  { x: 8, h: 44, bull: true },
  { x: 9, h: 30, bull: false },
];

const TICKER = ["BTC/USDT", "ETH/USDT", "SOL/USDT"];

/** Mini terminal — glass HUD, candles, AI ticker. */
export function LandingHeroTerminal({
  stats,
}: {
  stats: { value: string; label: string; accent: string }[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const root = rootRef.current;
      if (!root || reduced) return;

      gsap.from("[data-candle]", {
        scaleY: 0,
        transformOrigin: "bottom center",
        duration: 0.6,
        stagger: 0.06,
        ease: "power3.out",
        delay: 0.8,
      });

      gsap.to("[data-candle]", {
        scaleY: 1.08,
        duration: 1.2,
        stagger: { each: 0.15, repeat: -1, yoyo: true },
        ease: "sine.inOut",
        delay: 1.4,
      });

      gsap.to("[data-scan-line]", {
        y: 120,
        duration: 2.8,
        repeat: -1,
        ease: "none",
      });

      gsap.from("[data-hero-stat]", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        delay: 1.1,
        ease: "power2.out",
      });

      gsap.to("[data-ticker-item]", {
        opacity: 0.35,
        duration: 1.6,
        stagger: { each: 0.5, repeat: -1, yoyo: true },
        ease: "sine.inOut",
      });
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      className="glass-panel glass-shimmer relative overflow-hidden rounded-3xl p-1 shadow-2xl shadow-cyan-500/10"
    >
      <LandingAiNeural opacity={0.18} className="rounded-[1.35rem]" />

      <div className="relative overflow-hidden rounded-[1.35rem] border border-white/[0.06] bg-background/75 p-6 sm:p-8">
        <div
          data-scan-line
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
        />

        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
          <span className="ai-cursor font-mono text-cyan-400/90">Sarafy Terminal</span>
          <span className="glass-chip flex items-center gap-1.5 text-emerald-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            Live
          </span>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {TICKER.map((pair) => (
            <span
              key={pair}
              data-ticker-item
              className="glass-chip font-mono text-[9px] text-zinc-400 sm:text-[10px]"
            >
              {pair}
            </span>
          ))}
        </div>

        <div className="relative mb-6 flex h-28 items-end justify-between gap-1 px-1">
          {CANDLES.map((c) => (
            <div
              key={c.x}
              data-candle
              className="w-full max-w-[14px] origin-bottom rounded-sm shadow-sm"
              style={{
                height: `${c.h}%`,
                background: c.bull
                  ? "linear-gradient(to top, rgba(16,185,129,0.95), rgba(16,185,129,0.35))"
                  : "linear-gradient(to top, rgba(239,68,68,0.95), rgba(239,68,68,0.35))",
              }}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              data-hero-stat
              className="glass-panel glass-panel-hover rounded-xl p-4"
            >
              <p className={`text-xl font-bold tabular-nums sm:text-2xl ${s.accent}`}>
                {s.value}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
