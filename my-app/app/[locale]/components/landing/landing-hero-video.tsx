"use client";

import { LandingHeroCanvas } from "@/app/[locale]/components/landing/landing-hero-canvas";
import { useEffect, useRef, useState } from "react";

/**
 * Hero atmosphere — procedural AI canvas + optional stock video overlay.
 * Drop files at public/landing/hero-abstract.webm or .mp4 to blend on top.
 */
export function LandingHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoActive, setVideoActive] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onCanPlay = () => setVideoActive(true);
    const onError = () => setVideoActive(false);

    v.addEventListener("canplay", onCanPlay);
    v.addEventListener("error", onError);
    void v.play().catch(() => setVideoActive(false));

    return () => {
      v.removeEventListener("canplay", onCanPlay);
      v.removeEventListener("error", onError);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <LandingHeroCanvas />

      <video
        ref={videoRef}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 mix-blend-screen ${
          videoActive ? "opacity-[0.28]" : "opacity-0"
        }`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/landing/hero-poster.svg"
      >
        <source src="/landing/hero-abstract.webm" type="video/webm" />
        <source src="/landing/hero-abstract.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-b from-[#04060a]/20 via-[#04060a]/55 to-[#04060a]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(34,211,238,0.08),transparent_55%)]" />
    </div>
  );
}
