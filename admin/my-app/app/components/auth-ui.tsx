"use client";

import type { LucideIcon } from "lucide-react";
import { Copy, Eye, EyeOff, Loader2, Lock, Shield, ShieldCheck, Smartphone } from "lucide-react";
import { useState, type ReactNode } from "react";

export const cardClass =
  "rounded-md border border-border bg-popover p-5 sm:p-6";

export const inputClass =
  "h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-foreground/25 focus:ring-1 focus:ring-foreground/10 disabled:cursor-not-allowed disabled:opacity-50";

export const authInputWithIconClass = `${inputClass} ps-9`;

export function AuthButton({
  children,
  onClick,
  loading = false,
  disabled = false,
  variant = "primary",
}: {
  children: ReactNode;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "accent";
}) {
  const isDisabled = disabled || loading;
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      className={[
        "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
        "enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-45",
        variant === "accent"
          ? "border border-border bg-background text-foreground enabled:hover:bg-hover"
          : "border border-transparent bg-foreground text-background enabled:hover:opacity-90",
      ].join(" ")}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      <span>{children}</span>
    </button>
  );
}

export function AuthField({
  id,
  label,
  icon: Icon,
  children,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-center gap-1.5 text-sm text-foreground"
      >
        <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        {children}
      </div>
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  onKeyDown,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <AuthField id={id} label={label} icon={Lock}>
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        dir="ltr"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className={`${authInputWithIconClass} pe-10`}
      />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setVisible((v) => !v)}
        className="absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
        aria-label={visible ? "مخفی کردن رمز" : "نمایش رمز"}
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden />
        ) : (
          <Eye className="h-4 w-4" aria-hidden />
        )}
      </button>
    </AuthField>
  );
}

export function AdminFormHeader() {
  return (
    <div className="mb-6 flex flex-col items-center gap-3 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-md border border-border bg-surface-elevated">
        <Shield className="h-7 w-7 text-foreground" strokeWidth={1.75} aria-hidden />
      </span>
      <div>
        <h2 className="text-base font-semibold text-foreground">ورود مدیران</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Sarafy Admin — ایمیل سازمانی و رمز عبور
        </p>
      </div>
    </div>
  );
}

export function TwoFactorPanel({
  step,
  totpCode,
  onTotpCodeChange,
  loading,
  error,
  qrCodeDataUrl,
  setupKey,
  onSubmit,
  onBack,
}: {
  step: "verify2fa" | "setup2fa";
  totpCode: string;
  onTotpCodeChange: (v: string) => void;
  loading: boolean;
  error: string | null;
  qrCodeDataUrl?: string | null;
  setupKey?: string | null;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const isSetup = step === "setup2fa";
  const Icon = isSetup ? Smartphone : ShieldCheck;

  async function copyKey() {
    if (!setupKey) return;
    try {
      await navigator.clipboard.writeText(setupKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-start gap-2.5">
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
        <div>
          <h2 className="text-base font-semibold text-foreground">
            {isSetup ? "فعال‌سازی ۲FA" : "کد احراز هویت"}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isSetup
              ? "QR را اسکن کنید — فقط برای سوپر ادمین"
              : "کد ۶ رقمی Google Authenticator"}
          </p>
        </div>
      </div>
      {qrCodeDataUrl && (
        <div className="mb-4 flex justify-center rounded-md border border-border bg-white p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrCodeDataUrl} alt="QR" width={200} height={200} className="h-[200px] w-[200px]" />
        </div>
      )}
      {setupKey && (
        <div className="mb-4 space-y-2 rounded-md border border-border bg-surface-elevated p-3">
          <p className="text-xs text-muted-foreground">Setup Key</p>
          <p className="break-all text-center font-mono text-sm text-foreground">{setupKey}</p>
          <button
            type="button"
            onClick={() => void copyKey()}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-border text-xs text-muted-foreground hover:bg-hover"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden />
            {copied ? "کپی شد ✓" : "کپی Setup Key"}
          </button>
        </div>
      )}
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        dir="ltr"
        autoFocus
        placeholder="000000"
        value={totpCode}
        onChange={(e) =>
          onTotpCodeChange(e.target.value.replace(/\D/g, "").slice(0, 6))
        }
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit();
          }
        }}
        className={`${inputClass} py-3 text-center text-2xl tracking-[0.4em]`}
      />
      <AuthButton loading={loading} onClick={onSubmit}>
        {loading ? "در حال تأیید…" : isSetup ? "فعال‌سازی و ورود" : "تأیید و ورود"}
      </AuthButton>
      <button
        type="button"
        onClick={onBack}
        className="mt-3 w-full text-sm text-muted-foreground hover:text-foreground"
      >
        بازگشت
      </button>
      {error && (
        <p className="mt-3 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
