"use client";

import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

/** SVG goo blob — organic morph behind hero visual (no premium MorphSVG). */
export function LandingHeroMorph() {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const svg = svgRef.current;
      if (!svg || reduced) return;

      const blobs = svg.querySelectorAll<SVGCircleElement>("[data-blob]");
      blobs.forEach((blob, i) => {
        gsap.to(blob, {
          attr: {
            cx: Number(blob.getAttribute("cx")) + (i === 0 ? 40 : i === 1 ? -35 : 25),
            cy: Number(blob.getAttribute("cy")) + (i === 0 ? -30 : i === 1 ? 25 : -20),
            r: Number(blob.getAttribute("r")) + 12,
          },
          duration: 5 + i,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      gsap.to("[data-morph-ring]", {
        rotate: 360,
        transformOrigin: "50% 50%",
        duration: 48,
        repeat: -1,
        ease: "none",
      });
    },
    { scope: svgRef },
  );

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 600 600"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
      aria-hidden
    >
      <defs>
        <filter id="sarafy-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
            result="goo"
          />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
        <linearGradient id="sarafy-morph-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#a855f7" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <g filter="url(#sarafy-goo)" opacity="0.85">
        <circle data-blob cx="220" cy="260" r="110" fill="url(#sarafy-morph-grad)" />
        <circle data-blob cx="360" cy="240" r="95" fill="url(#sarafy-morph-grad)" />
        <circle data-blob cx="290" cy="340" r="85" fill="url(#sarafy-morph-grad)" />
      </g>

      <circle
        data-morph-ring
        cx="300"
        cy="300"
        r="195"
        fill="none"
        stroke="url(#sarafy-morph-grad)"
        strokeWidth="0.6"
        opacity="0.35"
      />
    </svg>
  );
}
