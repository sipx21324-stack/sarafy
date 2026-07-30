import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

export const locales = ["fa", "en", "ar", "ru", "zh", "tr"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fa";

/** زبان‌های راست‌به‌چپ */
export const rtlLocales: Locale[] = ["fa", "ar"];

export function isRtlLocale(locale: string) {
  return rtlLocales.includes(locale as Locale);
}

export const routing = defineRouting({
  locales: [...locales],
  defaultLocale,
  localePrefix: "as-needed",
});

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
