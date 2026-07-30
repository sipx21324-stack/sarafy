import { LoadingSpinner } from "./_components/loading-spinner";
import { getTranslations } from "next-intl/server";

export default async function LocaleLoading() {
  const t = await getTranslations("common");

  return (
    <div className="flex min-h-[50vh] flex-1 items-center justify-center bg-background px-4 py-24">
      <LoadingSpinner label={t("loading")} size="lg" />
    </div>
  );
}
