import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthShell } from "../_components/auth-shell";
import { AuthForm } from "./auth-form";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: t("authTitle"),
    description: t("authDescription"),
  };
}

export default function AuthPage() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <p className="text-center text-sm text-muted-foreground">…</p>
        }
      >
        <AuthForm />
      </Suspense>
    </AuthShell>
  );
}
