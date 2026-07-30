"use client";

import type { LucideIcon } from "lucide-react";
import { Eye, EyeOff, KeyRound, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthField, authInputWithIconClass } from "./auth-field";

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: LucideIcon;
  autoComplete?: "current-password" | "new-password";
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
};

export function PasswordField({
  id,
  label,
  value,
  onChange,
  icon = Lock,
  autoComplete = "current-password",
  onKeyDown,
}: PasswordFieldProps) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);

  return (
    <AuthField id={id} label={label} icon={icon}>
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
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
        className="absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        aria-pressed={visible}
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

export { KeyRound, Lock };
