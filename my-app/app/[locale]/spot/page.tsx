import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SpotClient } from "./spot-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("spot");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function SpotPage() {
  return <SpotClient />;
}
