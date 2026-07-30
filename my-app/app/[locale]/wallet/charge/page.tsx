import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ChargeClient } from "./charge-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("charge");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function ChargePage() {
  return <ChargeClient />;
}
