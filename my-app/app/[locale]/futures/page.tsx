import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FuturesClient } from "./futures-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("futures");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function FuturesPage() {
  return <FuturesClient />;
}
