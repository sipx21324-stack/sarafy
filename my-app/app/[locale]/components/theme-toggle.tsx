"use client";

import { useTheme } from "@/app/[locale]/_components/theme-provider";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const t = useTranslations("theme");
  const { theme, ready, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        ready ? (isDark ? t("switchToLight") : t("switchToDark")) : t("label")
      }
      title={ready ? (isDark ? t("switchToLight") : t("switchToDark")) : t("label")}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-hover text-muted-foreground transition hover:border-border hover:text-foreground"
      suppressHydrationWarning
    >
      {!ready ? (
        <span className="h-4 w-4 shrink-0" aria-hidden />
      ) : isDark ? (
        <Sun className="h-4 w-4 shrink-0" aria-hidden />
      ) : (
        <Moon className="h-4 w-4 shrink-0" aria-hidden />
      )}
    </button>
  );
}
