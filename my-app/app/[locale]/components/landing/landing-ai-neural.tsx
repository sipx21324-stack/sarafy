"use client";

import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

const NODES = [
  [80, 60], [180, 40], [280, 70], [380, 45], [480, 80],
  [60, 140], [160, 120], [260, 150], [360, 130], [500, 160],
  [100, 220], [220, 200], [340, 240], [440, 210],
  [150, 300], [300, 280], [420, 310],
];

const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9],
  [5, 6], [6, 7], [7, 8], [8, 9], [5, 10], [6, 11], [7, 12], [8, 13],
  [10, 11], [11, 12], [12, 13], [10, 14], [11, 14], [12, 15], [13, 16],
  [14, 15], [15, 16],
];

/** Floating neural mesh — AI atmosphere (glass-friendly, subtle). */
export function LandingAiNeural({
  className = "",
  opacity = 0.35,
}: {
  className?: string;
  opacity?: number;
}) {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const svg = svgRef.current;
      if (!svg || reduced) return;

      gsap.to("[data-neural-node]", {
        attr: { r: 3.8 },
        opacity: 0.95,
        duration: 2.2,
        stagger: { each: 0.08, from: "random", repeat: -1, yoyo: true },
        ease: "sine.inOut",
      });

      gsap.to("[data-neural-line]", {
        strokeOpacity: 0.55,
        duration: 2.8,
        stagger: { each: 0.05, from: "random", repeat: -1, yoyo: true },
        ease: "sine.inOut",
      });

      gsap.to(svg, {
        y: -12,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: svgRef },
  );

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 560 360"
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity }}
    >
      <defs>
        <linearGradient id="neural-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#c084fc" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.4" />
        </linearGradient>
        <filter id="neural-glow">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter="url(#neural-glow)">
        {EDGES.map(([a, b], i) => {
          const [x1, y1] = NODES[a];
          const [x2, y2] = NODES[b];
          return (
            <line
              key={i}
              data-neural-line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="url(#neural-grad)"
              strokeWidth="0.6"
              strokeOpacity="0.2"
            />
          );
        })}
        {NODES.map(([cx, cy], i) => (
          <circle
            key={i}
            data-neural-node
            cx={cx}
            cy={cy}
            r="2.2"
            fill="#22d3ee"
            opacity="0.45"
          />
        ))}
      </g>
    </svg>
  );
}
