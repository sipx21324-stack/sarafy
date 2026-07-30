import type { LedgerSummary } from "@/lib/api";
import type { SwapTradeRecord } from "@/lib/trading/swap-trade.types";
import {
  ConnectionStatus,
  OrderStatus,
  OrderType,
  Side,
} from "@/lib/trading/tv-constants";

type TvOrder = {
  id: string;
  symbol: string;
  type: number;
  side: number;
  qty: number;
  status: number;
  limitPrice?: number;
  stopPrice?: number;
  filledQty?: number;
  avgPrice?: number;
  updateTime?: number;
};

type TvPosition = {
  id: string;
  symbol: string;
  qty: number;
  side: number;
  avgPrice: number;
};

type TvExecution = {
  id: string;
  symbol: string;
  price: number;
  qty: number;
  side: number;
  time: number;
};

type PreOrder = {
  symbol: string;
  type: number;
  side: number;
  qty: number;
  limitPrice?: number;
  stopPrice?: number;
  currentQuotes?: { ask: number; bid: number };
};

type BrokerHost = {
  factory: {
    createDelegate: <T extends (...args: unknown[]) => void>() => {
      subscribe: (fn: T) => void;
      unsubscribe: (fn: T) => void;
      fire: (...args: Parameters<T>) => void;
    };
  };
  defaultContextMenuActions: (
    context: unknown,
    params?: unknown,
  ) => Promise<unknown[]>;
  domUpdate: (
    symbol: string,
    data: {
      snapshot: boolean;
      asks: { price: number; volume: number }[];
      bids: { price: number; volume: number }[];
    },
  ) => void;
  orderUpdate: (order: TvOrder) => void;
  positionUpdate: (position: TvPosition) => void;
  equityUpdate: (equity: number) => void;
};

export type SarafyBrokerDeps = {
  getLedger: () => LedgerSummary | null;
  getLastPrice: (symbol: string) => number | null;
  marketApi: string;
  executeMarketSwap: (payload: {
    fromAsset: "USDT" | "BTC";
    toAsset: "USDT" | "BTC";
    amount: string;
  }) => Promise<{ balances: LedgerSummary["balances"] }>;
  onBalancesChanged?: (balances: LedgerSummary["balances"]) => void;
};

const TRADABLE = new Set(["BTC/USDT", "ETH/USDT", "SOL/USDT"]);

function parseBalances(ledger: LedgerSummary | null) {
  const usdt = parseFloat(ledger?.balances.USDT ?? "0") || 0;
  const btc = parseFloat(ledger?.balances.BTC ?? "0") || 0;
  return { usdt, btc };
}

function nextOrderId(): string {
  return `sarafy-${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
}

async function fetchDepth(
  marketApi: string,
  symbol: string,
): Promise<{
  snapshot: boolean;
  asks: { price: number; volume: number }[];
  bids: { price: number; volume: number }[];
} | null> {
  try {
    const base = marketApi.replace(/\/$/, "");
    const res = await fetch(
      `${base}/depth/${encodeURIComponent(symbol)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const book = (await res.json()) as {
      bids?: { price: number; qty: number }[];
      asks?: { price: number; qty: number }[];
    };
    return {
      snapshot: true,
      asks: (book.asks ?? [])
        .map((l) => ({ price: l.price, volume: l.qty }))
        .sort((a, b) => a.price - b.price),
      bids: (book.bids ?? [])
        .map((l) => ({ price: l.price, volume: l.qty }))
        .sort((a, b) => a.price - b.price),
    };
  } catch {
    return null;
  }
}

export class SarafyBroker {
  private readonly _host: BrokerHost;
  private readonly _deps: SarafyBrokerDeps;
  private readonly _orders = new Map<string, TvOrder>();
  private readonly _executions: TvExecution[] = [];
  private readonly _domTimers = new Map<string, ReturnType<typeof setInterval>>();
  private _domSymbol: string | null = null;
  private _hydratedIds = new Set<string>();

  constructor(host: BrokerHost, deps: SarafyBrokerDeps) {
    this._host = host;
    this._deps = deps;
  }

  connectionStatus() {
    return ConnectionStatus.Connected;
  }

  async isTradable(symbol: string) {
    return TRADABLE.has(symbol);
  }

  async chartContextMenuActions(context: unknown, options?: unknown) {
    return this._host.defaultContextMenuActions(context, options);
  }

  async accountsMetainfo() {
    return [{ id: "sarafy-spot", name: "Sarafy Spot", currency: "USDT" }];
  }

  currentAccount() {
    return "sarafy-spot";
  }

  accountManagerInfo() {
    return {
      accountTitle: "Sarafy",
      summary: [
        { text: "USDT", wValue: 0, formatter: "fixed" as const },
        { text: "BTC", wValue: 0, formatter: "fixed" as const },
      ],
      orderColumns: [
        { label: "Symbol", id: "symbol", dataFields: ["symbol"] },
        { label: "Side", id: "side", dataFields: ["side"] },
        { label: "Type", id: "type", dataFields: ["type"] },
        { label: "Qty", id: "qty", dataFields: ["qty"] },
        { label: "Price", id: "limitPrice", dataFields: ["limitPrice"] },
        { label: "Status", id: "status", dataFields: ["status"] },
      ],
      positionColumns: [
        { label: "Symbol", id: "symbol", dataFields: ["symbol"] },
        { label: "Qty", id: "qty", dataFields: ["qty"] },
        { label: "Avg", id: "avgPrice", dataFields: ["avgPrice"] },
      ],
      historyColumns: [
        { label: "Symbol", id: "symbol", dataFields: ["symbol"] },
        { label: "Side", id: "side", dataFields: ["side"] },
        { label: "Qty", id: "qty", dataFields: ["qty"] },
        { label: "Avg", id: "avgPrice", dataFields: ["avgPrice"] },
        { label: "Status", id: "status", dataFields: ["status"] },
      ],
    };
  }

  async orders() {
    return [...this._orders.values()].filter(
      (o) => o.status === OrderStatus.Working || o.status === OrderStatus.Placing,
    );
  }

  async ordersHistory() {
    return [...this._orders.values()].filter(
      (o) =>
        o.status === OrderStatus.Filled ||
        o.status === OrderStatus.Canceled ||
        o.status === OrderStatus.Rejected,
    );
  }

  async positions(): Promise<TvPosition[]> {
    const ledger = this._deps.getLedger();
    const { btc } = parseBalances(ledger);
    if (btc <= 0) return [];
    const price = this._deps.getLastPrice("BTC/USDT") ?? 0;
    return [
      {
        id: "BTC/USDT",
        symbol: "BTC/USDT",
        qty: btc,
        side: Side.Buy,
        avgPrice: price,
      },
    ];
  }

  async executions(symbol: string): Promise<TvExecution[]> {
    if (!symbol) return [...this._executions];
    return this._executions.filter((e) => e.symbol === symbol);
  }

  hydrateFromSwapHistory(trades: SwapTradeRecord[]): void {
    const sorted = [...trades].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
    for (const trade of sorted) {
      if (this._hydratedIds.has(trade.id)) continue;
      this.recordExternalFill(trade, { notify: false });
      this._hydratedIds.add(trade.id);
    }
    this.refreshEquity();
    void this._syncPositions();
  }

  recordExternalFill(
    trade: SwapTradeRecord,
    opts?: { notify?: boolean },
  ): void {
    const side = trade.from === "USDT" ? Side.Buy : Side.Sell;
    const qty =
      side === Side.Buy
        ? parseFloat(trade.toAmount) || 0
        : parseFloat(trade.fromAmount) || 0;
    const price = parseFloat(trade.price) || 0;
    const updateTime = new Date(trade.createdAt).getTime();

    const filled: TvOrder = {
      id: trade.id,
      symbol: "BTC/USDT",
      type: OrderType.Market,
      side,
      qty,
      status: OrderStatus.Filled,
      filledQty: qty,
      avgPrice: price,
      updateTime,
    };
    this._orders.set(trade.id, filled);
    if (opts?.notify !== false) {
      this._host.orderUpdate(filled);
    }

    this._executions.push({
      id: `${trade.id}-exec`,
      symbol: "BTC/USDT",
      price,
      qty,
      side,
      time: updateTime,
    });
    this.refreshEquity();
    void this._syncPositions();
  }

  refreshEquity(): void {
    const ledger = this._deps.getLedger();
    const { usdt, btc } = parseBalances(ledger);
    const px = this._deps.getLastPrice("BTC/USDT") ?? 0;
    this._host.equityUpdate(usdt + btc * px);
  }

  async symbolInfo(symbol: string) {
    const price = this._deps.getLastPrice(symbol) ?? 1;
    const minTick = price >= 1000 ? 0.01 : price >= 1 ? 0.0001 : 0.000001;
    const [base, quote] = symbol.split("/");
    return {
      qty: {
        min: 0.00001,
        max: 1_000_000,
        step: 0.00001,
      },
      pipValue: minTick,
      pipSize: minTick,
      minTick,
      description: symbol,
      currency: quote ?? "USDT",
      baseCurrency: base ?? "BTC",
      quoteCurrency: quote ?? "USDT",
      domVolumePrecision: 4,
    };
  }

  subscribeEquity() {
    this.refreshEquity();
  }

  unsubscribeEquity() {
    /* no-op */
  }

  subscribeDOM(symbol: string) {
    this.unsubscribeDOM(symbol);
    this._domSymbol = symbol;
    const poll = async () => {
      const depth = await fetchDepth(this._deps.marketApi, symbol);
      if (depth) this._host.domUpdate(symbol, depth);
    };
    void poll();
    this._domTimers.set(symbol, setInterval(() => void poll(), 2_000));
  }

  unsubscribeDOM(symbol: string) {
    const timer = this._domTimers.get(symbol);
    if (timer) clearInterval(timer);
    this._domTimers.delete(symbol);
    if (this._domSymbol === symbol) this._domSymbol = null;
  }

  async placeOrder(order: PreOrder) {
    const id = nextOrderId();
    const now = Date.now();

    if (order.type === OrderType.Market && order.symbol === "BTC/USDT") {
      const placing: TvOrder = {
        id,
        symbol: order.symbol,
        type: order.type,
        side: order.side,
        qty: order.qty,
        status: OrderStatus.Placing,
        updateTime: now,
      };
      this._orders.set(id, placing);
      this._host.orderUpdate(placing);

      try {
        const price = order.currentQuotes?.ask ?? this._deps.getLastPrice("BTC/USDT") ?? 0;
        const result =
          order.side === Side.Buy
            ? await this._deps.executeMarketSwap({
                fromAsset: "USDT",
                toAsset: "BTC",
                amount: String(order.qty * price),
              })
            : await this._deps.executeMarketSwap({
                fromAsset: "BTC",
                toAsset: "USDT",
                amount: String(order.qty),
              });

        const filled: TvOrder = {
          ...placing,
          status: OrderStatus.Filled,
          filledQty: order.qty,
          avgPrice: price,
          updateTime: Date.now(),
        };
        this._orders.set(id, filled);
        this._host.orderUpdate(filled);
        this._deps.onBalancesChanged?.(result.balances);
        this._executions.push({
          id: `${id}-exec`,
          symbol: order.symbol,
          price,
          qty: order.qty,
          side: order.side,
          time: Date.now(),
        });
        this.refreshEquity();
        await this._syncPositions();
        return { orderId: id };
      } catch {
        const rejected: TvOrder = {
          ...placing,
          status: OrderStatus.Rejected,
          updateTime: Date.now(),
        };
        this._orders.set(id, rejected);
        this._host.orderUpdate(rejected);
        throw new Error("Market order failed");
      }
    }

    const working: TvOrder = {
      id,
      symbol: order.symbol,
      type: order.type,
      side: order.side,
      qty: order.qty,
      status: OrderStatus.Working,
      limitPrice: order.limitPrice,
      stopPrice: order.stopPrice,
      updateTime: now,
    };
    this._orders.set(id, working);
    this._host.orderUpdate(working);
    return { orderId: id };
  }

  async modifyOrder(order: TvOrder) {
    const existing = this._orders.get(order.id);
    if (!existing) return;
    const updated = { ...existing, ...order, updateTime: Date.now() };
    this._orders.set(order.id, updated);
    this._host.orderUpdate(updated);
  }

  async cancelOrder(orderId: string) {
    const order = this._orders.get(orderId);
    if (!order) return;
    const canceled = {
      ...order,
      status: OrderStatus.Canceled,
      updateTime: Date.now(),
    };
    this._orders.set(orderId, canceled);
    this._host.orderUpdate(canceled);
  }

  async cancelOrders(
    symbol: string,
    side: number | undefined,
    orderIds: string[],
  ) {
    for (const id of orderIds) {
      const order = this._orders.get(id);
      if (!order || order.symbol !== symbol) continue;
      if (side != null && order.side !== side) continue;
      await this.cancelOrder(id);
    }
  }

  private async _syncPositions() {
    const positions = await this.positions();
    for (const p of positions) {
      this._host.positionUpdate(p);
    }
  }
}
