import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ChargeResultClient } from "./charge-result-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("charge");
  return {
    title: t("resultMetaTitle"),
    description: t("metaDescription"),
  };
}

export default function ChargeResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
          …
        </div>
      }
    >
      <ChargeResultClient />
    </Suspense>
  );
}
