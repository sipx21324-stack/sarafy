import { ExchangeHeader } from "../components/exchange-header";
import { MarketsOverviewClient } from "./overview/markets-overview-client";

export default function MarketsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <ExchangeHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
