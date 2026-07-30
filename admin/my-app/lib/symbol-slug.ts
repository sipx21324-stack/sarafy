export function encodeSymbolSlug(symbol: string): string {
  return symbol.replace(/\//g, "-");
}

export function decodeSymbolSlug(slug: string): string {
  const decoded = decodeURIComponent(slug);
  if (decoded.includes("/")) return decoded;
  const idx = decoded.lastIndexOf("-");
  if (idx <= 0) return decoded;
  return `${decoded.slice(0, idx)}/${decoded.slice(idx + 1)}`;
}
