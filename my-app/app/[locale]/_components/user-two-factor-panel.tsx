"use client";

import { cardClass, inputClass } from "@/app/[locale]/_components/auth-shared";
import { AuthButton } from "@/app/[locale]/_components/auth-button";
import { Copy, ShieldCheck, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type Props = {
  step: "verify2fa" | "setup2fa";
  totpCode: string;
  onTotpCodeChange: (value: string) => void;
  loading: boolean;
  error: string | null;
  qrCodeDataUrl?: string | null;
  setupKey?: string | null;
  onSubmit: () => void;
  onBack: () => void;
};

export function UserTwoFactorPanel({
  step,
  totpCode,
  onTotpCodeChange,
  loading,
  error,
  qrCodeDataUrl,
  setupKey,
  onSubmit,
  onBack,
}: Props) {
  const t = useTranslations("auth");
  const [copiedKey, setCopiedKey] = useState(false);

  async function copySetupKey() {
    if (!setupKey) return;
    try {
      await navigator.clipboard.writeText(setupKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      /* ignore */
    }
  }

  function onEnterKey(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmit();
    }
  }

  if (step === "verify2fa") {
    return (
      <div className={cardClass}>
        <div className="mb-4 flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
            strokeWidth={1.75}
            aria-hidden
          />
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {t("twoFactorTitle")}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("twoFactorHint")}
            </p>
          </div>
        </div>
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
          onKeyDown={onEnterKey}
          className={`${inputClass} py-3 text-center text-2xl tracking-[0.4em]`}
        />
        <AuthButton
          disabled={loading}
          onClick={onSubmit}
          className="mt-4"
        >
          {loading ? t("twoFactorVerifying") : t("twoFactorConfirm")}
        </AuthButton>
        <button
          type="button"
          onClick={onBack}
          className="mt-3 w-full text-sm text-muted-foreground hover:text-foreground"
        >
          {t("twoFactorBack")}
        </button>
        {error && (
          <p
            className="mt-3 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-center text-sm text-red-600 dark:text-red-400"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-start gap-2.5">
        <Smartphone
          className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
          strokeWidth={1.75}
          aria-hidden
        />
        <div>
          <h2 className="text-base font-semibold text-foreground">
            {t("twoFactorSetupTitle")}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("twoFactorSetupHint")}
          </p>
        </div>
      </div>
      {qrCodeDataUrl && (
        <div className="mb-4 flex justify-center rounded-md border border-border bg-white p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrCodeDataUrl}
            alt="QR code for Google Authenticator"
            width={200}
            height={200}
            className="h-[200px] w-[200px]"
          />
        </div>
      )}
      {setupKey && (
        <div className="mb-4 space-y-2 rounded-md border border-border bg-surface-elevated p-3">
          <p className="text-xs text-muted-foreground">{t("twoFactorSetupKey")}</p>
          <p className="break-all text-center font-mono text-sm tracking-wider text-foreground">
            {setupKey}
          </p>
          <button
            type="button"
            onClick={() => void copySetupKey()}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-border text-xs text-muted-foreground hover:bg-hover"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden />
            {copiedKey ? t("twoFactorCopied") : t("twoFactorCopyKey")}
          </button>
          <p className="text-center text-[10px] text-muted-foreground">
            {t("twoFactorManualHint")}
          </p>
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
        onKeyDown={onEnterKey}
        className={`${inputClass} py-3 text-center text-2xl tracking-[0.4em]`}
      />
      <AuthButton
        disabled={loading}
        onClick={onSubmit}
        className="mt-4"
      >
        {loading ? t("twoFactorActivating") : t("twoFactorActivate")}
      </AuthButton>
      <button
        type="button"
        onClick={onBack}
        className="mt-3 w-full text-sm text-muted-foreground hover:text-foreground"
      >
        {t("twoFactorBack")}
      </button>
      {error && (
        <p
          className="mt-3 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-center text-sm text-red-600 dark:text-red-400"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
