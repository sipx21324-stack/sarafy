"use client";

import {
  checkPhoneExists,
  getAuthToken,
  isAuthSession,
  loginUser,
  saveAuthSession,
  setupUser2fa,
  verifyUser2fa,
  type AuthLogin2faRequired,
  type AuthLogin2faSetup,
} from "@/lib/api";
import { Link, useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { AuthFormHeader } from "@/app/[locale]/_components/auth-form-header";
import { AuthButton } from "../_components/auth-button";
import { AuthField, authInputWithIconClass } from "../_components/auth-field";
import { PasswordField } from "../_components/password-field";
import { UserTwoFactorPanel } from "../_components/user-two-factor-panel";
import { cardClass } from "../_components/auth-shared";
import { Phone } from "lucide-react";

type Step = "phone" | "auth" | "verify2fa" | "setup2fa";

function normalizePhone(value: string) {
  let p = value.replace(/\s+/g, "").replace(/^\+98/, "0");
  if (/^9\d{9}$/.test(p)) p = `0${p}`;
  return p;
}

function isValidIranMobile(phone: string) {
  return /^09\d{9}$/.test(normalizePhone(phone));
}

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [mounted, setMounted] = useState(false);
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [setupToken, setSetupToken] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [setupKey, setSetupKey] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [twoFaError, setTwoFaError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    if (getAuthToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  function begin2faVerify(result: AuthLogin2faRequired) {
    setTempToken(result.tempToken);
    setSetupToken(null);
    setQrCodeDataUrl(null);
    setSetupKey(null);
    setTotpCode("");
    setTwoFaError(null);
    setStep("verify2fa");
  }

  function begin2faSetup(result: AuthLogin2faSetup) {
    setSetupToken(result.setupToken);
    setQrCodeDataUrl(result.qrCodeDataUrl);
    setSetupKey(result.setupKey);
    setTempToken(null);
    setTotpCode("");
    setTwoFaError(null);
    setStep("setup2fa");
  }

  function backFrom2fa() {
    setStep("auth");
    setTempToken(null);
    setSetupToken(null);
    setQrCodeDataUrl(null);
    setSetupKey(null);
    setTotpCode("");
    setTwoFaError(null);
  }

  async function handlePhoneStep() {
    const raw = normalizePhone(phone);
    if (!isValidIranMobile(raw)) {
      setError("شماره موبایل را به‌صورت 09123456789 وارد کنید.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { exists } = await checkPhoneExists(raw);
      if (!exists) {
        router.push(`/register?phone=${encodeURIComponent(raw)}`);
        return;
      }
      setPhone(raw);
      setStep("auth");
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در بررسی شماره");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin() {
    if (!phone) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await loginUser({
        product: "sarafy",
        identifier: phone,
        password,
      });
      if ("requires2faSetup" in result && result.requires2faSetup) {
        begin2faSetup(result);
        return;
      }
      if ("requires2fa" in result && result.requires2fa) {
        begin2faVerify(result);
        return;
      }
      if (!isAuthSession(result)) return;
      saveAuthSession(result);
      setSuccess(`ورود موفق — ${result.user.fullName}`);
      setTimeout(() => router.replace("/dashboard"), 400);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ورود");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2fa() {
    if (!tempToken) {
      setTwoFaError("نشست منقضی شده — دوباره وارد شوید.");
      backFrom2fa();
      return;
    }
    if (!/^\d{6}$/.test(totpCode)) {
      setTwoFaError("کد ۶ رقمی Google Authenticator را وارد کنید.");
      return;
    }
    setLoading(true);
    setTwoFaError(null);
    try {
      const session = await verifyUser2fa(tempToken, totpCode);
      saveAuthSession(session);
      setSuccess(`ورود موفق — ${session.user.fullName}`);
      setTimeout(() => router.replace("/dashboard"), 400);
    } catch (err) {
      setTwoFaError(err instanceof Error ? err.message : "کد نامعتبر است");
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup2fa() {
    if (!setupToken) {
      setTwoFaError("نشست منقضی شده — دوباره وارد شوید.");
      backFrom2fa();
      return;
    }
    if (!/^\d{6}$/.test(totpCode)) {
      setTwoFaError("کد ۶ رقمی Google Authenticator را وارد کنید.");
      return;
    }
    setLoading(true);
    setTwoFaError(null);
    try {
      const session = await setupUser2fa(setupToken, totpCode);
      saveAuthSession(session);
      setSuccess(`ورود موفق — ${session.user.fullName}`);
      setTimeout(() => router.replace("/dashboard"), 400);
    } catch (err) {
      setTwoFaError(err instanceof Error ? err.message : "کد نامعتبر است");
    } finally {
      setLoading(false);
    }
  }

  function onEnterKey(e: React.KeyboardEvent, action: () => void) {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  }

  if (!mounted) {
    return (
      <div className={cardClass}>
        <p className="text-center text-sm text-muted-foreground">در حال بارگذاری…</p>
      </div>
    );
  }

  if (step === "verify2fa" || step === "setup2fa") {
    return (
      <UserTwoFactorPanel
        step={step}
        totpCode={totpCode}
        onTotpCodeChange={setTotpCode}
        loading={loading}
        error={twoFaError}
        qrCodeDataUrl={qrCodeDataUrl}
        setupKey={setupKey}
        onSubmit={() =>
          void (step === "verify2fa" ? handleVerify2fa() : handleSetup2fa())
        }
        onBack={backFrom2fa}
      />
    );
  }

  return (
    <div className={cardClass}>
      <AuthFormHeader variant={step === "phone" ? "login" : "password"} />

      <div className="mb-5 flex items-center gap-2 text-[11px] uppercase tracking-wide text-muted-foreground">
        <span className={step === "phone" ? "text-foreground" : ""}>1</span>
        <span className="h-px flex-1 bg-border" />
        <span className={step === "auth" ? "text-foreground" : ""}>2</span>
      </div>

      {step === "phone" && (
        <div className="space-y-4">
          <AuthField id="phone" label="شماره موبایل" icon={Phone}>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              dir="ltr"
              placeholder="09123456789"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onKeyDown={(e) => onEnterKey(e, () => void handlePhoneStep())}
              className={authInputWithIconClass}
            />
          </AuthField>
          <AuthButton loading={loading} onClick={() => void handlePhoneStep()}>
            {loading ? "در حال بررسی…" : "ادامه"}
          </AuthButton>
          <p className="text-center text-sm text-muted-foreground">
            حساب ندارید؟{" "}
            <Link
              href="/register"
              className="font-medium text-foreground underline-offset-2 hover:underline"
            >
              ثبت‌نام
            </Link>
          </p>
        </div>
      )}

      {step === "auth" && (
        <div className="space-y-4">
          <div className="rounded-md border border-border bg-surface-elevated px-3 py-2.5">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
              ورود با شماره
            </p>
            <p className="mt-0.5 text-sm font-medium text-foreground" dir="ltr">
              {phone}
            </p>
            <button
              type="button"
              onClick={() => {
                setStep("phone");
                setError(null);
              }}
              className="mt-2 text-xs text-muted-foreground hover:text-foreground hover:underline"
            >
              تغییر شماره
            </button>
          </div>
          <PasswordField
            id="login-password"
            label="رمز عبور"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            onKeyDown={(e) => onEnterKey(e, () => void handlePasswordLogin())}
          />
          <AuthButton
            loading={loading}
            disabled={!password.trim()}
            onClick={() => void handlePasswordLogin()}
          >
            {loading ? "در حال ورود…" : "ورود"}
          </AuthButton>
        </div>
      )}

      {success && (
        <p className="mt-4 rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-center text-sm text-emerald-600 dark:text-emerald-400">
          {success}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-center text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
