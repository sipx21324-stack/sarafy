"use client";

import {
  checkEmailExists,
  getAuthToken,
  isAuthSession,
  loginUser,
  registerUser,
  saveAuthSession,
  setupUser2fa,
  verifyUser2fa,
  type AuthLogin2faRequired,
  type AuthLogin2faSetup,
} from "@/lib/api";
import { UserTwoFactorPanel } from "../_components/user-two-factor-panel";
import { useRouter } from "@/i18n/routing";
import { notify } from "@/lib/toast";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthButton, AuthLinkButton } from "../_components/auth-button";
import { AuthField, authInputWithIconClass } from "../_components/auth-field";
import { KeyRound, PasswordField } from "../_components/password-field";
import { AuthFormHeader } from "../_components/auth-form-header";
import { cardClass } from "../_components/auth-shared";
import { Mail, Phone, User } from "lucide-react";

type Step = "email" | "login" | "register" | "verify2fa" | "setup2fa";
type EmailValidation = "empty" | "invalid" | "valid";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function getEmailValidation(value: string): EmailValidation {
  const email = normalizeEmail(value);
  if (!email) return "empty";
  if (!EMAIL_PATTERN.test(email)) return "invalid";
  return "valid";
}

function normalizePhone(value: string) {
  let p = value.replace(/\s+/g, "").replace(/^\+98/, "0");
  if (/^9\d{9}$/.test(p)) p = `0${p}`;
  return p;
}

export function AuthForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();

  function redirectAfterAuth() {
    const next = searchParams.get("next")?.trim();
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      router.replace(next);
      return;
    }
    router.replace("/dashboard");
  }
  const [step, setStep] = useState<Step>("email");
  const [accountEmail, setAccountEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [touched, setTouched] = useState(false);
  const [twoFaReturnStep, setTwoFaReturnStep] = useState<"login" | "register">(
    "login",
  );
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [setupToken, setSetupToken] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [setupKey, setSetupKey] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [twoFaError, setTwoFaError] = useState<string | null>(null);
  const emailCheckInFlight = useRef(false);
  const autoCheckedQuery = useRef(false);

  const emailStatus = useMemo(
    () => getEmailValidation(emailInput),
    [emailInput],
  );

  const resolveEmailStep = useCallback(
    async (normalized: string) => {
      if (emailCheckInFlight.current) return;
      emailCheckInFlight.current = true;
      setLoading(true);
      try {
        const { exists } = await checkEmailExists(normalized);
        setAccountEmail(normalized);
        setEmailInput(normalized);
        setPassword("");
        setConfirmPassword("");
        setFullName("");
        setStep(exists ? "login" : "register");
        return exists;
      } catch (err) {
        notify.error(err instanceof Error ? err.message : t("checkEmailFailed"));
        return null;
      } finally {
        setLoading(false);
        emailCheckInFlight.current = false;
      }
    },
    [t],
  );

  useEffect(() => {
    setMounted(true);
    if (getAuthToken()) {
      router.replace("/dashboard");
      return;
    }

    const phoneQuery = searchParams.get("phone")?.trim();
    if (phoneQuery) {
      setPhone(normalizePhone(phoneQuery));
    }

    const emailQuery = searchParams.get("email")?.trim();
    if (!emailQuery) return;

    const normalized = normalizeEmail(emailQuery);
    setEmailInput(normalized);
    if (getEmailValidation(normalized) !== "valid") {
      setTouched(true);
      return;
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!mounted || autoCheckedQuery.current) return;
    const emailQuery = searchParams.get("email")?.trim();
    if (!emailQuery) return;
    const normalized = normalizeEmail(emailQuery);
    if (getEmailValidation(normalized) !== "valid") return;

    autoCheckedQuery.current = true;
    void resolveEmailStep(normalized);
  }, [mounted, searchParams, resolveEmailStep]);

  function resetToEmail() {
    setStep("email");
    setEmailInput(accountEmail);
    setPassword("");
    setConfirmPassword("");
    setTouched(false);
    autoCheckedQuery.current = false;
  }

  async function handleEmailStep() {
    setTouched(true);
    if (emailStatus !== "valid") {
      notify.error(
        emailStatus === "empty" ? t("emailRequired") : t("invalidEmail"),
      );
      return;
    }

    const normalized = normalizeEmail(emailInput);
    await resolveEmailStep(normalized);
  }

  function begin2faVerify(result: AuthLogin2faRequired, returnStep: "login" | "register") {
    setTwoFaReturnStep(returnStep);
    setTempToken(result.tempToken);
    setSetupToken(null);
    setQrCodeDataUrl(null);
    setSetupKey(null);
    setTotpCode("");
    setTwoFaError(null);
    setStep("verify2fa");
  }

  function begin2faSetup(result: AuthLogin2faSetup, returnStep: "login" | "register") {
    setTwoFaReturnStep(returnStep);
    setSetupToken(result.setupToken);
    setQrCodeDataUrl(result.qrCodeDataUrl);
    setSetupKey(result.setupKey);
    setTempToken(null);
    setTotpCode("");
    setTwoFaError(null);
    setStep("setup2fa");
  }

  function backFrom2fa() {
    setStep(twoFaReturnStep);
    setTempToken(null);
    setSetupToken(null);
    setQrCodeDataUrl(null);
    setSetupKey(null);
    setTotpCode("");
    setTwoFaError(null);
  }

  async function handleLogin() {
    if (!accountEmail) return;
    setLoading(true);
    try {
      const result = await loginUser({
        product: "sarafy",
        identifier: accountEmail,
        password,
      });
      if ("requires2faSetup" in result && result.requires2faSetup) {
        begin2faSetup(result, "login");
        return;
      }
      if ("requires2fa" in result && result.requires2fa) {
        begin2faVerify(result, "login");
        return;
      }
      if (!isAuthSession(result)) return;
      saveAuthSession(result);
      notify.success(t("loginSuccess", { name: result.user.fullName }));
      setTimeout(() => redirectAfterAuth(), 400);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("login"));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2fa() {
    if (!tempToken) {
      setTwoFaError(t("twoFactorExpired"));
      backFrom2fa();
      return;
    }
    if (!/^\d{6}$/.test(totpCode)) {
      setTwoFaError(t("twoFactorInvalidCode"));
      return;
    }
    setLoading(true);
    setTwoFaError(null);
    try {
      const session = await verifyUser2fa(tempToken, totpCode);
      saveAuthSession(session);
      notify.success(t("loginSuccess", { name: session.user.fullName }));
      setTimeout(() => redirectAfterAuth(), 400);
    } catch (err) {
      setTwoFaError(err instanceof Error ? err.message : t("twoFactorInvalidCode"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup2fa() {
    if (!setupToken) {
      setTwoFaError(t("twoFactorExpired"));
      backFrom2fa();
      return;
    }
    if (!/^\d{6}$/.test(totpCode)) {
      setTwoFaError(t("twoFactorInvalidCode"));
      return;
    }
    setLoading(true);
    setTwoFaError(null);
    try {
      const session = await setupUser2fa(setupToken, totpCode);
      saveAuthSession(session);
      const msg =
        twoFaReturnStep === "register"
          ? t("registerSuccess", { name: session.user.fullName })
          : t("loginSuccess", { name: session.user.fullName });
      notify.success(msg);
      setTimeout(() => redirectAfterAuth(), 400);
    } catch (err) {
      setTwoFaError(err instanceof Error ? err.message : t("twoFactorInvalidCode"));
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister() {
    if (!fullName.trim() || !accountEmail || !password) {
      notify.error(t("requiredFields"));
      return;
    }
    if (password.length < 8) {
      notify.error(t("passwordMin"));
      return;
    }
    if (password !== confirmPassword) {
      notify.error(t("passwordMismatch"));
      return;
    }

    const normalizedPhone = phone.trim() ? normalizePhone(phone) : undefined;
    if (
      normalizedPhone &&
      normalizedPhone.length > 0 &&
      !/^09\d{9}$/.test(normalizedPhone)
    ) {
      notify.error(t("invalidPhoneFormat"));
      return;
    }

    setLoading(true);
    try {
      const result = await registerUser({
        product: "sarafy",
        fullName: fullName.trim(),
        email: accountEmail,
        password,
        phone: normalizedPhone,
      });
      if ("requires2faSetup" in result && result.requires2faSetup) {
        begin2faSetup(result, "register");
        return;
      }
      if ("requires2fa" in result && result.requires2fa) {
        begin2faVerify(result, "register");
        return;
      }
      if (!isAuthSession(result)) return;
      saveAuthSession(result);
      notify.success(t("registerSuccess", { name: result.user.fullName }));
      setTimeout(() => redirectAfterAuth(), 800);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : t("register"));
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

  const emailBorderClass =
    !touched || emailStatus === "empty"
      ? ""
      : emailStatus === "valid"
        ? "border-emerald-500/50 focus:border-emerald-500/60 focus:ring-emerald-500/20"
        : "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20";

  if (!mounted) {
    return (
      <div className={cardClass}>
        <p className="text-center text-sm text-muted-foreground">{t("loading")}</p>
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

  const step2Active = step === "login" || step === "register";

  return (
    <div className={cardClass}>
      <AuthFormHeader
        variant={
          step === "email"
            ? "email"
            : step === "login"
              ? "login"
              : "register"
        }
      />

      <div className="mb-5 flex items-center gap-2 text-[11px] uppercase tracking-wide text-muted-foreground">
        <span className={step === "email" ? "text-foreground" : ""}>1</span>
        <span className="h-px flex-1 bg-border" />
        <span className={step2Active ? "text-foreground" : ""}>2</span>
      </div>

      {step === "email" && (
        <div className="space-y-4">
          <AuthField id="auth-email" label={t("emailLabel")} icon={Mail}>
            <input
              id="auth-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              placeholder="you@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onBlur={() => setTouched(true)}
              onKeyDown={(e) => onEnterKey(e, () => void handleEmailStep())}
              className={`${authInputWithIconClass} ${emailBorderClass}`}
              aria-invalid={touched && emailStatus !== "valid"}
              aria-describedby="auth-email-hint"
            />
          </AuthField>
          <p
            id="auth-email-hint"
            className={`-mt-2 min-h-[1.25rem] text-xs ${
              !touched || emailStatus === "empty"
                ? "text-muted-foreground"
                : emailStatus === "valid"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
            }`}
            role="status"
            aria-live="polite"
          >
            {!touched || emailStatus === "empty"
              ? t("emailHint")
              : emailStatus === "valid"
                ? t("emailValid")
                : t("invalidEmail")}
          </p>
          <AuthButton
            loading={loading}
            disabled={touched && emailStatus !== "valid"}
            onClick={() => void handleEmailStep()}
          >
            {loading ? t("checking") : t("continue")}
          </AuthButton>
        </div>
      )}

      {step === "login" && (
        <div className="space-y-4">
          <EmailBanner email={accountEmail} onChange={resetToEmail} />
          <PasswordField
            id="auth-password"
            label={t("passwordLabel")}
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            onKeyDown={(e) => onEnterKey(e, () => void handleLogin())}
          />
          <AuthButton
            loading={loading}
            disabled={!password.trim()}
            onClick={() => void handleLogin()}
          >
            {loading ? t("loggingIn") : t("login")}
          </AuthButton>
        </div>
      )}

      {step === "register" && (
        <div className="space-y-4">
          <EmailBanner email={accountEmail} onChange={resetToEmail} />
          <AuthField id="fullName" label={t("fullName")} icon={User}>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={authInputWithIconClass}
            />
          </AuthField>
          <AuthField id="phone" label={t("phoneOptional")} icon={Phone}>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              dir="ltr"
              placeholder="09123456789"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={authInputWithIconClass}
            />
          </AuthField>
          <PasswordField
            id="reg-password"
            label={t("passwordLabel")}
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
          />
          <PasswordField
            id="confirmPassword"
            label={t("confirmPassword")}
            icon={KeyRound}
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            onKeyDown={(e) => onEnterKey(e, () => void handleRegister())}
          />
          <p className="text-xs leading-6 text-muted-foreground">{t("terms")}</p>
          <AuthButton
            loading={loading}
            disabled={!fullName.trim() || !password || !confirmPassword}
            onClick={() => void handleRegister()}
          >
            {loading ? t("registering") : t("register")}
          </AuthButton>
        </div>
      )}
    </div>
  );
}

function EmailBanner({
  email,
  onChange,
}: {
  email: string;
  onChange: () => void;
}) {
  const t = useTranslations("auth");
  return (
    <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface-elevated px-3 py-2.5">
      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
          {t("emailBanner")}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-foreground" dir="ltr">
          {email}
        </p>
        <AuthLinkButton onClick={onChange}>{t("changeEmail")}</AuthLinkButton>
      </div>
    </div>
  );
}
