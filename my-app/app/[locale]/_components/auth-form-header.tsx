"use client";

import type { LucideIcon } from "lucide-react";
import { LogIn, Lock, Mail, Shield } from "lucide-react";

type Variant = "login" | "password" | "register" | "email" | "admin";

const config: Record<
  Variant,
  { icon: LucideIcon; title: string; subtitle: string }
> = {
  email: {
    icon: Mail,
    title: "ورود یا ثبت‌نام",
    subtitle: "ایمیل خود را وارد کنید",
  },
  login: {
    icon: LogIn,
    title: "ورود به حساب",
    subtitle: "رمز عبور همین ایمیل را وارد کنید",
  },
  password: {
    icon: Lock,
    title: "ورود",
    subtitle: "رمز عبور حساب خود را وارد کنید",
  },
  register: {
    icon: LogIn,
    title: "ساخت حساب جدید",
    subtitle: "فرم زیر را تکمیل کنید",
  },
  admin: {
    icon: Shield,
    title: "ورود مدیران",
    subtitle: "ایمیل سازمانی و رمز عبور",
  },
};

export function AuthFormHeader({ variant }: { variant: Variant }) {
  const { icon: Icon, title, subtitle } = config[variant];

  return (
    <div className="mb-6 flex flex-col items-center gap-3 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-md border border-border bg-surface-elevated">
        <Icon className="h-7 w-7 text-foreground" strokeWidth={1.75} aria-hidden />
      </span>
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}
