"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
};

const PARTICLE_COUNT = 48;
const LINK_DIST = 140;

/** Procedural AI mesh loop — stock-video feel without external assets. */
export function LandingHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let t = 0;
    const particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initParticles = () => {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: 1 + Math.random() * 2,
        });
      }
    };

    const draw = () => {
      t += reduced ? 0 : 0.008;
      ctx.clearRect(0, 0, w, h);

      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "rgba(6, 182, 212, 0.06)");
      g.addColorStop(0.5, "rgba(168, 85, 247, 0.05)");
      g.addColorStop(1, "rgba(6, 182, 212, 0.04)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx + Math.sin(t + p.y * 0.01) * 0.15;
          p.y += p.vy + Math.cos(t + p.x * 0.01) * 0.12;
          if (p.x < -20) p.x = w + 20;
          if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20;
          if (p.y > h + 20) p.y = -20;
        }
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > LINK_DIST) continue;
          const alpha = (1 - dist / LINK_DIST) * 0.35;
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const p of particles) {
        const pulse = reduced ? 1 : 0.7 + Math.sin(t * 2 + p.x * 0.02) * 0.3;
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6 * pulse);
        grd.addColorStop(0, "rgba(192, 132, 252, 0.9)");
        grd.addColorStop(0.4, "rgba(34, 211, 238, 0.5)");
        grd.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      const scanY = reduced ? h * 0.3 : ((t * 40) % (h + 80)) - 40;
      const scan = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
      scan.addColorStop(0, "rgba(34, 211, 238, 0)");
      scan.addColorStop(0.5, "rgba(34, 211, 238, 0.08)");
      scan.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = scan;
      ctx.fillRect(0, scanY - 30, w, 60);

      raf = requestAnimationFrame(draw);
    };

    resize();
    initParticles();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      initParticles();
    });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute inset-0 h-full w-full opacity-90"
    />
  );
}
