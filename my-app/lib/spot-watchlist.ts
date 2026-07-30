import { MAJOR_SYMBOLS } from "@/lib/zero-market-majors";

const STORAGE_KEY = "sarafy-spot-watchlist";

export function getDefaultWatchlist(): string[] {
  return ["BTC/USDT", "ETH/USDT", "SOL/USDT"];
}

export function readWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultWatchlist();
    const parsed = JSON.parse(raw) as string[];
    if (!Array.isArray(parsed) || parsed.length === 0) return getDefaultWatchlist();
    return parsed.filter((s) => typeof s === "string" && s.includes("/"));
  } catch {
    return getDefaultWatchlist();
  }
}

export function writeWatchlist(symbols: string[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
}

export function addToWatchlist(symbol: string, current: string[]): string[] {
  if (current.includes(symbol)) return current;
  const next = [...current, symbol];
  writeWatchlist(next);
  return next;
}

export function removeFromWatchlist(symbol: string, current: string[]): string[] {
  const next = current.filter((s) => s !== symbol);
  if (next.length === 0) return getDefaultWatchlist();
  writeWatchlist(next);
  return next;
}

export const AVAILABLE_SYMBOLS = [...MAJOR_SYMBOLS];
