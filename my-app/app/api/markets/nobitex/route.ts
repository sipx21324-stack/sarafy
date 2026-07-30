import { NextResponse } from "next/server";
import {
  fetchBtcUsdtFromAnalysis,
  fetchLiveMarkets,
} from "@/lib/nobitex-market";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await fetchLiveMarkets();

    const analysisUrl = process.env.ANALYSIS_API_URL?.trim();
    if (analysisUrl) {
      const btcUsdt = await fetchBtcUsdtFromAnalysis(analysisUrl);
      if (btcUsdt != null) {
        const btc = payload.markets.find((m) => m.symbol === "BTC");
        if (btc && (btc.priceUsdt == null || btc.priceUsdt === 0)) {
          btc.priceUsdt = btcUsdt;
        }
      }
    }

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Nobitex fetch failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
