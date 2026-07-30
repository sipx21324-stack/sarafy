"use client";

import {
  adminLogin,
  adminSetup2fa,
  adminVerify2fa,
  getAdminToken,
  isAdminSession,
  saveAdminSession,
  type AdminLogin2faRequired,
  type AdminLogin2faSetup,
} from "@/lib/api";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AdminFormHeader,
  AuthButton,
  AuthField,
  authInputWithIconClass,
  cardClass,
  PasswordField,
  TwoFactorPanel,
} from "../components/auth-ui";
import { Mail } from "lucide-react";

type Step = "credentials" | "verify2fa" | "setup2fa";

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [setupToken, setSetupToken] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [setupKey, setSetupKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getAdminToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  function begin2faVerify(result: AdminLogin2faRequired) {
    setTempToken(result.tempToken);
    setSetupToken(null);
    setQrCodeDataUrl(null);
    setSetupKey(null);
    setTotpCode("");
    setError(null);
    setStep("verify2fa");
  }

  function begin2faSetup(result: AdminLogin2faSetup) {
    setSetupToken(result.setupToken);
    setQrCodeDataUrl(result.qrCodeDataUrl);
    setSetupKey(result.setupKey);
    setTempToken(null);
    setTotpCode("");
    setError(null);
    setStep("setup2fa");
  }

  function backToCredentials() {
    setStep("credentials");
    setTempToken(null);
    setSetupToken(null);
    setQrCodeDataUrl(null);
    setSetupKey(null);
    setTotpCode("");
    setError(null);
  }

  async function handleLogin() {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError("ایمیل و رمز عبور را وارد کنید.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await adminLogin(trimmedEmail, password);
      if ("requires2faSetup" in result && result.requires2faSetup) {
        begin2faSetup(result);
        return;
      }
      if ("requires2fa" in result && result.requires2fa) {
        begin2faVerify(result);
        return;
      }
      if (!isAdminSession(result)) return;
      saveAdminSession(result);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ورود");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2fa() {
    if (!tempToken) {
      setError("نشست منقضی شده — دوباره وارد شوید.");
      backToCredentials();
      return;
    }
    if (!/^\d{6}$/.test(totpCode)) {
      setError("کد ۶ رقمی Google Authenticator را وارد کنید.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const session = await adminVerify2fa(tempToken, totpCode);
      saveAdminSession(session);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "کد نامعتبر است");
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup2fa() {
    if (!setupToken) {
      setError("نشست منقضی شده — دوباره وارد شوید.");
      backToCredentials();
      return;
    }
    if (!/^\d{6}$/.test(totpCode)) {
      setError("کد ۶ رقمی Google Authenticator را وارد کنید.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const session = await adminSetup2fa(setupToken, totpCode);
      saveAdminSession(session);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "کد نامعتبر است");
    } finally {
      setLoading(false);
    }
  }

  if (step === "verify2fa" || step === "setup2fa") {
    return (
      <TwoFactorPanel
        step={step}
        totpCode={totpCode}
        onTotpCodeChange={setTotpCode}
        loading={loading}
        error={error}
        qrCodeDataUrl={qrCodeDataUrl}
        setupKey={setupKey}
        onSubmit={() =>
          void (step === "verify2fa" ? handleVerify2fa() : handleSetup2fa())
        }
        onBack={backToCredentials}
      />
    );
  }

  return (
    <div className={cardClass}>
      <AdminFormHeader />
      <p className="mb-4 text-center text-xs text-muted-foreground">
        سوپر ادمین: Google Authenticator الزامی است
      </p>
      <div className="space-y-4">
        <AuthField id="admin-email" label="ایمیل" icon={Mail}>
          <input
            id="admin-email"
            type="email"
            inputMode="email"
            autoComplete="username"
            dir="ltr"
            placeholder="superadmin@noebank.local"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleLogin();
              }
            }}
            className={authInputWithIconClass}
          />
        </AuthField>
        <PasswordField
          id="admin-password"
          label="رمز عبور"
          value={password}
          onChange={setPassword}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleLogin();
            }
          }}
        />
        <AuthButton
          loading={loading}
          disabled={!email.trim() || !password}
          onClick={() => void handleLogin()}
        >
          {loading ? "در حال ورود…" : "ورود به پنل"}
        </AuthButton>
      </div>
      {error && (
        <p className="mt-4 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
