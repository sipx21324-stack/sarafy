import type { ZeroMarketMajorRow } from "@/lib/zero-market-majors";

export type AiPickReason = "momentum" | "highVolume" | "rebound" | "stable";

export type AiPick = ZeroMarketMajorRow & {
  score: number;
  reason: AiPickReason;
};

export function computeAiPicks(markets: ZeroMarketMajorRow[]): AiPick[] {
  const maxVol = Math.max(
    ...markets.map((m) => m.volume24hQuote ?? 0),
    1,
  );

  return markets
    .filter((m) => m.priceUsdt != null)
    .map((m) => {
      const change = m.change24h ?? 0;
      const vol = m.volume24hQuote ?? 0;
      let score = 0;
      let reason: AiPickReason = "stable";

      if (change >= 5) {
        score += 40;
        reason = "momentum";
      } else if (change >= 2) {
        score += 28;
        reason = "momentum";
      } else if (change <= -4) {
        score += 22;
        reason = "rebound";
      }

      const volScore = (vol / maxVol) * 35;
      score += volScore;
      if (volScore > 25 && reason === "stable") reason = "highVolume";

      if (Math.abs(change) < 1 && volScore > 15) {
        score += 10;
        reason = "stable";
      }

      return { ...m, score, reason };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
