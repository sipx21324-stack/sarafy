/** BTC/USDT → BTC-USDT for URL paths */
export function encodeSymbolSlug(symbol: string): string {
  return symbol.replace(/\//g, "-");
}

/** BTC-USDT → BTC/USDT */
export function decodeSymbolSlug(slug: string): string {
  if (slug.includes("/")) return decodeURIComponent(slug);
  const decoded = decodeURIComponent(slug);
  const idx = decoded.lastIndexOf("-");
  if (idx <= 0) return decoded;
  return `${decoded.slice(0, idx)}/${decoded.slice(idx + 1)}`;
}

export function resolveIconUrl(baseAsset: string, iconUrl?: string | null): string {
  if (iconUrl?.trim()) return iconUrl.trim();
  const base = baseAsset.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!base) return "";
  return `https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/32/color/${base}.png`;
}
