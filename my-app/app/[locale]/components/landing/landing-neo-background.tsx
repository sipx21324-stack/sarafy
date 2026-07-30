"use client";

import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

type Variant = "hero" | "section" | "ai";

const ORB_PRESETS: Record<
  Variant,
  { className: string; dataOrb: string; size: string }[]
> = {
  hero: [
    {
      dataOrb: "a",
      size: "h-[42vmax] w-[42vmax]",
      className:
        "left-[-12%] top-[-18%] bg-[radial-gradient(circle,rgba(6,182,212,0.35)_0%,transparent_68%)]",
    },
    {
      dataOrb: "b",
      size: "h-[36vmax] w-[36vmax]",
      className:
        "right-[-8%] top-[8%] bg-[radial-gradient(circle,rgba(168,85,247,0.28)_0%,transparent_70%)]",
    },
    {
      dataOrb: "c",
      size: "h-[30vmax] w-[30vmax]",
      className:
        "bottom-[-10%] left-[28%] bg-[radial-gradient(circle,rgba(245,158,11,0.18)_0%,transparent_72%)]",
    },
  ],
  section: [
    {
      dataOrb: "a",
      size: "h-[28vmax] w-[28vmax]",
      className:
        "left-[-6%] top-[-20%] bg-[radial-gradient(circle,rgba(34,211,238,0.12)_0%,transparent_70%)]",
    },
    {
      dataOrb: "b",
      size: "h-[24vmax] w-[24vmax]",
      className:
        "right-[-4%] bottom-[-15%] bg-[radial-gradient(circle,rgba(139,92,246,0.1)_0%,transparent_72%)]",
    },
  ],
  ai: [
    {
      dataOrb: "a",
      size: "h-[32vmax] w-[32vmax]",
      className:
        "left-[10%] top-[-15%] bg-[radial-gradient(circle,rgba(217,70,239,0.2)_0%,transparent_70%)]",
    },
    {
      dataOrb: "b",
      size: "h-[28vmax] w-[28vmax]",
      className:
        "right-[5%] bottom-[-10%] bg-[radial-gradient(circle,rgba(6,182,212,0.15)_0%,transparent_72%)]",
    },
  ],
};

/** Neo-minimal 2026 — morphing mesh orbs + grain + grid (CSS + GSAP). */
export function LandingNeoBackground({
  variant = "section",
  className = "",
}: {
  variant?: Variant;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const orbs = ORB_PRESETS[variant];

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const root = rootRef.current;
      if (!root || reduced) return;

      root.querySelectorAll<HTMLElement>("[data-neo-orb]").forEach((orb, i) => {
        gsap.to(orb, {
          x: i % 2 === 0 ? 48 : -40,
          y: i % 2 === 0 ? -32 : 36,
          scale: 1.08,
          duration: 7 + i * 1.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      gsap.to("[data-neo-gradient]", {
        backgroundPosition: "100% 50%",
        duration: 14,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Slow color-morph wash */}
      <div
        data-neo-gradient
        className="neo-gradient-morph absolute inset-0 opacity-40"
      />

      {orbs.map((o) => (
        <div
          key={o.dataOrb}
          data-neo-orb
          data-orb={o.dataOrb}
          className={`absolute rounded-full blur-[90px] will-change-transform ${o.size} ${o.className}`}
        />
      ))}

      {/* Subtle grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />

      {/* Film grain */}
      <div className="neo-grain absolute inset-0 opacity-[0.035]" />
    </div>
  );
}
