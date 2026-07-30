"use client";

import { LandingAiSection } from "./landing-ai-section";
import { LandingFeatures } from "./landing-features";
import { LandingHero } from "./landing-hero";
import { LandingHorizontalShowcase } from "./landing-horizontal-showcase";
import { LandingMarkets } from "./landing-markets";
import { LandingNotifyFooter } from "./landing-notify-footer";
import { LandingPinnedStory } from "./landing-pinned-story";
import { LandingProducts } from "./landing-products";
import { LandingSmoothScroll } from "./landing-smooth-scroll";
import { registerGsapPlugins } from "@/lib/landing/register-gsap";
import { useEffect } from "react";

/**
 * Cinematic landing — GSAP ScrollTrigger + Lenis smooth scroll.
 * Sections: Hero → Pinned story → Products → Horizontal showcase → Markets → Features → AI → Notify
 */
export function LandingPage() {
  useEffect(() => {
    registerGsapPlugins();
  }, []);

  return (
    <LandingSmoothScroll>
      <main className="bg-background text-foreground">
        <LandingHero />
        <LandingPinnedStory />
        <LandingProducts />
        <LandingHorizontalShowcase />
        <LandingMarkets />
        <LandingFeatures />
        <LandingAiSection />
        <LandingNotifyFooter />
      </main>
    </LandingSmoothScroll>
  );
}
