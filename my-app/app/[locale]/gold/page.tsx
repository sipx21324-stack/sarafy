import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GoldLandingClient } from "./gold-landing-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("gold");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function GoldPage() {
  return <GoldLandingClient />;
}
