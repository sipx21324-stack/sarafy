import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PracticeClient } from "./practice-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("practice");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function PracticePage() {
  return <PracticeClient />;
}


