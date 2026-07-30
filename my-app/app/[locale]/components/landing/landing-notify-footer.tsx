"use client";

import { registerGsapPlugins, gsap } from "@/lib/landing/register-gsap";
import { useGSAP } from "@gsap/react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

export function LandingNotifyFooter() {
  const t = useTranslations("home");
  const notifyRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const el = notifyRef.current;
      if (!el || reduced) return;

      gsap.from("[data-notify-inner]", {
        y: 32,
        opacity: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: notifyRef },
  );

  return (
    <>
      <section
        ref={notifyRef}
        id="notify"
        className="border-t border-white/5 bg-background px-4 py-20 sm:px-6 lg:px-8"
      >
        <div
          data-notify-inner
          className="mx-auto max-w-xl text-center"
        >
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            {t("notifyTitle")}
          </h2>
          <p className="mt-3 text-zinc-500">{t("notifySubtitle")}</p>
          <form className="mt-8 flex flex-col gap-3 sm:flex-row" action="#">
            <label htmlFor="notify-email" className="sr-only">
              Email
            </label>
            <input
              id="notify-email"
              type="email"
              placeholder={t("emailPlaceholder")}
              dir="ltr"
              className="h-12 flex-1 rounded-xl border border-white/10 bg-zinc-900 px-4 text-left text-white outline-none transition focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20"
            />
            <button
              type="submit"
              className="h-12 rounded-xl bg-gradient-to-l from-cyan-500 to-cyan-600 px-8 font-medium text-[#06080d] transition hover:from-cyan-400"
            >
              {t("notifySubmit")}
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-white/5 px-4 py-8 text-center text-sm text-zinc-600 lg:px-8">
        <p>
          © {new Date().getFullYear()} Sarafy — {t("footerRights")}
        </p>
      </footer>
    </>
  );
}
