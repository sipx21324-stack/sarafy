"use client";

import { Loader2 } from "lucide-react";

type AuthButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "accent";
  className?: string;
};

export function AuthButton({
  children,
  onClick,
  loading = false,
  disabled = false,
  variant = "primary",
  className = "",
}: AuthButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-busy={loading}
      onClick={onClick}
      className={[
        "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
        "select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "enabled:cursor-pointer",
        "disabled:cursor-not-allowed disabled:opacity-45",
        variant === "accent"
          ? "border border-border bg-background text-foreground enabled:hover:bg-hover"
          : "border border-transparent bg-foreground text-background enabled:hover:opacity-90",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
      ) : null}
      <span>{children}</span>
    </button>
  );
}

export function AuthLinkButton({
  children,
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={[
        "mt-2 text-xs text-muted-foreground underline-offset-2 transition-colors",
        "enabled:cursor-pointer enabled:hover:text-foreground enabled:hover:underline",
        "disabled:cursor-not-allowed disabled:opacity-50",
      ].join(" ")}
    >
      {children}
    </button>
  );
}
