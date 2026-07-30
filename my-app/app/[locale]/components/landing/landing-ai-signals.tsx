"use client";

import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

const SIGNALS = [
  "agent.scan · BTC/USDT",
  "signal.confidence 0.94",
  "sentiment ↑ bullish",
  "risk.check · passed",
];

/** Drifting AI data tokens — glass HUD feel. */
export function LandingAiSignals({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const root = rootRef.current;
      if (!root || reduced) return;

      gsap.from("[data-ai-signal]", {
        opacity: 0,
        x: -12,
        duration: 0.7,
        stagger: 0.15,
        delay: 1.2,
        ease: "power2.out",
      });

      root.querySelectorAll<HTMLElement>("[data-ai-signal]").forEach((el, i) => {
        gsap.to(el, {
          opacity: 0.35,
          duration: 1.8 + i * 0.3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.4,
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      className={`pointer-events-none absolute inset-x-4 top-4 z-20 space-y-1.5 sm:inset-x-6 ${className}`}
      aria-hidden
    >
      {SIGNALS.map((line) => (
        <div
          key={line}
          data-ai-signal
          className="glass-chip w-fit font-mono text-[9px] tracking-wide text-cyan-300/80 sm:text-[10px]"
        >
          <span className="mr-1.5 inline-block h-1 w-1 rounded-full bg-fuchsia-400" />
          {line}
        </div>
      ))}
    </div>
  );
}
