type DepthLevel = { price: number; volume: number };
type DepthPayload = {
  snapshot: boolean;
  asks: DepthLevel[];
  bids: DepthLevel[];
};

type DepthCallback = (depth: DepthPayload) => void;

type UdfFeed = {
  onReady: (cb: (config: unknown) => void) => void;
  searchSymbols: (...args: unknown[]) => void;
  resolveSymbol: (...args: unknown[]) => void;
  getBars: (...args: unknown[]) => void;
  subscribeBars: (...args: unknown[]) => void;
  unsubscribeBars: (...args: unknown[]) => void;
  getServerTime?: (cb: (time: number) => void) => void;
  getQuotes?: (...args: unknown[]) => void;
  subscribeQuotes?: (...args: unknown[]) => void;
  unsubscribeQuotes?: (...args: unknown[]) => void;
};

type BookRow = { price: number; qty: number };
type BookResponse = {
  bids?: BookRow[];
  asks?: BookRow[];
};

const DEPTH_MS = 2_000;

function depthUrl(marketApi: string, symbol: string): string {
  const base = marketApi.replace(/\/$/, "");
  return `${base}/depth/${encodeURIComponent(symbol)}`;
}

async function fetchDepth(
  marketApi: string,
  symbol: string,
): Promise<DepthPayload | null> {
  try {
    const res = await fetch(depthUrl(marketApi, symbol), { cache: "no-store" });
    if (!res.ok) return null;
    const book = (await res.json()) as BookResponse;
    const asks = (book.asks ?? [])
      .map((l) => ({ price: l.price, volume: l.qty }))
      .sort((a, b) => a.price - b.price);
    const bids = (book.bids ?? [])
      .map((l) => ({ price: l.price, volume: l.qty }))
      .sort((a, b) => a.price - b.price);
    return { snapshot: true, asks, bids };
  } catch {
    return null;
  }
}

/**
 * UDF datafeed from Zero Market + Level-2 (DOM / order book).
 */
export function createZeroMarketDatafeed(
  udfFeed: UdfFeed,
  marketApi: string,
): UdfFeed & {
  subscribeDepth: (
    symbolInfo: { ticker?: string; name: string },
    callback: DepthCallback,
  ) => string;
  unsubscribeDepth: (subscriberUID: string) => void;
} {
  const depthTimers = new Map<string, ReturnType<typeof setInterval>>();

  const proxy = new Proxy(udfFeed, {
    get(target, prop, receiver) {
      if (prop === "subscribeDepth") {
        return (
          symbolInfo: { ticker?: string; name: string },
          callback: DepthCallback,
        ) => {
          const symbol = symbolInfo.ticker ?? symbolInfo.name;
          const uid = `depth-${symbol}-${Date.now()}`;

          const push = async () => {
            const depth = await fetchDepth(marketApi, symbol);
            if (depth) callback(depth);
          };

          void push();
          depthTimers.set(
            uid,
            setInterval(() => void push(), DEPTH_MS),
          );
          return uid;
        };
      }
      if (prop === "unsubscribeDepth") {
        return (subscriberUID: string) => {
          const timer = depthTimers.get(subscriberUID);
          if (timer) clearInterval(timer);
          depthTimers.delete(subscriberUID);
        };
      }
      return Reflect.get(target, prop, receiver);
    },
  });

  return proxy as UdfFeed & {
    subscribeDepth: (
      symbolInfo: { ticker?: string; name: string },
      callback: DepthCallback,
    ) => string;
    unsubscribeDepth: (subscriberUID: string) => void;
  };
}
