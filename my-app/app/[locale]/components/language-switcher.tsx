"use client";

import { usePathname, useRouter } from "@/i18n/routing";
import { locales, type Locale } from "@/i18n/routing";
import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

export function LanguageSwitcher() {
  const t = useTranslations("locale");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function select(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    router.replace(pathname, { locale: next });
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t("label")}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-hover text-muted-foreground transition hover:border-border hover:text-foreground"
      >
        <Languages className="h-4 w-4" aria-hidden />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("label")}
          className="absolute end-0 top-[calc(100%+0.5rem)] z-[60] min-w-[10rem] overflow-hidden rounded-xl border border-border bg-popover py-1 shadow-xl shadow-black/20 dark:shadow-black/40"
        >
          {locales.map((code) => (
            <li key={code} role="option" aria-selected={code === locale}>
              <button
                type="button"
                onClick={() => select(code)}
                className={`flex w-full px-4 py-2 text-start text-sm transition hover:bg-hover ${
                  code === locale
                    ? "font-medium text-cyan-600 dark:text-cyan-300"
                    : "text-muted-foreground"
                }`}
              >
                {t(code)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
