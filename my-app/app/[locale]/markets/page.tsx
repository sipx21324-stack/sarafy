import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SpotMarketsClient } from "./spot-markets-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("markets");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function MarketsPage() {
  return <SpotMarketsClient />;
}
