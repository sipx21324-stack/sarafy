import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PropClient } from "./prop-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("prop");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function PropPage() {
  return <PropClient />;
}
