"use client";

import { registerUser, saveAuthSession } from "@/lib/api";
import { Link, useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthButton } from "../_components/auth-button";
import { AuthField, authInputWithIconClass } from "../_components/auth-field";
import { PasswordField } from "../_components/password-field";
import { cardClass } from "../_components/auth-shared";
import { Mail, Phone, User } from "lucide-react";

function normalizePhone(value: string) {
  let p = value.replace(/\s+/g, "").replace(/^\+98/, "0");
  if (/^9\d{9}$/.test(p)) p = `0${p}`;
  return p;
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fromQuery = searchParams.get("phone")?.trim();
    if (fromQuery) setPhone(normalizePhone(fromQuery));
  }, [searchParams]);

  async function doRegister() {
    const normalizedPhone = normalizePhone(phone);
    if (!fullName || !normalizedPhone || !password) {
      setMessage("نام، موبایل و رمز عبور الزامی است.");
      return;
    }
    if (!/^09\d{9}$/.test(normalizedPhone)) {
      setMessage("شماره موبایل معتبر نیست (09123456789).");
      return;
    }
    if (password.length < 8) {
      setMessage("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      const result = await registerUser({
        product: "sarafy",
        fullName: fullName.trim(),
        phone: normalizedPhone,
        email: email.trim() || undefined,
        password,
      });
      saveAuthSession(result);
      setMessage(`ثبت‌نام موفق — خوش آمدید ${result.user.fullName}`);
      setTimeout(() => router.replace("/dashboard"), 800);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "خطا در ثبت‌نام");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cardClass}>
      <div className="space-y-4">
        <AuthField id="fullName" label="نام و نام خانوادگی" icon={User}>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={authInputWithIconClass}
          />
        </AuthField>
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
            className={authInputWithIconClass}
          />
        </AuthField>
        <AuthField id="email" label="ایمیل (اختیاری)" icon={Mail}>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authInputWithIconClass}
          />
        </AuthField>
        <PasswordField
          id="password"
          label="رمز عبور"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />
        <PasswordField
          id="confirmPassword"
          label="تکرار رمز عبور"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void doRegister();
            }
          }}
        />
        <p className="text-xs leading-6 text-muted-foreground">
          با ثبت‌نام، شرایط استفاده Sarafy را می‌پذیرید.
        </p>
        <AuthButton loading={loading} onClick={() => void doRegister()}>
          {loading ? "در حال ثبت…" : "ثبت‌نام"}
        </AuthButton>
        <p className="text-center text-sm text-muted-foreground">
          حساب دارید؟{" "}
          <Link
            href="/auth"
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            ورود
          </Link>
        </p>
      </div>
      {message && (
        <p className="mt-4 rounded-md border border-border bg-surface-elevated px-3 py-2 text-center text-sm text-foreground">
          {message}
        </p>
      )}
    </div>
  );
}
