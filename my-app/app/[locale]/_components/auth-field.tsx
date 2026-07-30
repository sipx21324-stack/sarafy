"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { inputClass } from "./auth-shared";

type AuthFieldProps = {
  id: string;
  label: string;
  icon: LucideIcon;
  children: ReactNode;
};

export function AuthField({ id, label, icon: Icon, children }: AuthFieldProps) {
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

export const authInputWithIconClass = `${inputClass} ps-9`;
