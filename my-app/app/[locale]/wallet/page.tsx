import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { WalletClient } from "./wallet-client";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("wallet");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function WalletPage() {
  return <WalletClient />;
}
