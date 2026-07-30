import { InstrumentDetailClient } from "./instrument-detail-client";

type Props = {
  params: Promise<{ symbol: string; locale: string }>;
};

export default async function InstrumentDetailPage({ params }: Props) {
  const { symbol } = await params;
  return <InstrumentDetailClient symbolSlug={symbol} />;
}
