"use client";

import { registerGsapPlugins, gsap, ScrollTrigger } from "@/lib/landing/register-gsap";
import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

/**
 * Lenis + GSAP ScrollTrigger (official integration).
 * GSAP ticker time is seconds — Lenis.raf expects milliseconds.
 */
export function LandingSmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    registerGsapPlugins();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
