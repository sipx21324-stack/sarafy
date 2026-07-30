import {
  ConnectionStatus,
  OrderStatus,
  OrderType,
  ParentType,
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
  parentId?: string;
  parentType?: number;
};

type TvIndividualPosition = {
  id: string;
  date: number;
  symbol: string;
  qty: number;
  side: number;
  price: number;
  stopLoss?: number;
  takeProfit?: number;
};

type TvPosition = {
  id: string;
  symbol: string;
  qty: number;
  side: number;
  avgPrice: number;
  unrealizedPl?: number;
};

type TvExecution = {
  id: string;
  symbol: string;
  price: number;
  qty: number;
  side: number;
  time: number;
};

export type FuturesPaperPosition = {
  id: string;
  symbol: string;
  side: number;
  qty: number;
  avgPrice: number;
  markPrice: number;
  unrealizedPl: number;
  leverage: number;
  stopLoss?: number;
  takeProfit?: number;
};

export type FuturesPaperOrder = {
  id: string;
  symbol: string;
  side: number;
  qty: number;
  avgPrice?: number;
  status: number;
  updateTime?: number;
};

export type FuturesPaperExecution = TvExecution;

export type FuturesPaperSnapshot = {
  marginUsdt: number;
  equityUsdt: number;
  unrealizedPl: number;
  positions: FuturesPaperPosition[];
  orderHistory: FuturesPaperOrder[];
  executions: FuturesPaperExecution[];
};

type PreOrder = {
  symbol: string;
  type: number;
  side: number;
  qty: number;
  limitPrice?: number;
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
  plUpdate: (positionId: string, pl: number) => void;
  executionUpdate?: (execution: TvExecution) => void;
  individualPositionUpdate?: (position: TvIndividualPosition) => void;
  currentAccountUpdate?: () => void;
};

export type FuturesBrokerDeps = {
  userId: string;
  getLeverage: () => number;
  getLastPrice: (symbol: string) => number | null;
  marketApi: string;
  onStateChanged?: () => void;
};

type StoredPosition = {
  id: string;
  symbol: string;
  qty: number;
  side: number;
  avgPrice: number;
  leverage: number;
  openTime: number;
  stopLoss?: number;
  takeProfit?: number;
  slOrderId?: string;
  tpOrderId?: string;
};

type StoredState = {
  marginUsdt: number;
  positions: StoredPosition[];
  orders?: FuturesPaperOrder[];
  executions?: FuturesPaperExecution[];
};

const TRADABLE = new Set(["BTC/USDT", "ETH/USDT", "SOL/USDT"]);
const DEFAULT_MARGIN = 10_000;

function storageKey(userId: string): string {
  return `sarafy-futures-paper:${userId}`;
}

function loadState(userId: string): StoredState {
  if (typeof window === "undefined") {
    return { marginUsdt: DEFAULT_MARGIN, positions: [] };
  }
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return { marginUsdt: DEFAULT_MARGIN, positions: [] };
    const parsed = JSON.parse(raw) as StoredState;
    return {
      marginUsdt: parsed.marginUsdt ?? DEFAULT_MARGIN,
      positions: (parsed.positions ?? []).map((p) => ({
        id: p.id ?? nextPositionId(),
        symbol: p.symbol,
        qty: p.qty,
        side: p.side,
        avgPrice: p.avgPrice,
        leverage: p.leverage,
        openTime: p.openTime ?? Date.now(),
        stopLoss: p.stopLoss,
        takeProfit: p.takeProfit,
        slOrderId: p.slOrderId,
        tpOrderId: p.tpOrderId,
      })),
      orders: parsed.orders,
      executions: parsed.executions,
    };
  } catch {
    return { marginUsdt: DEFAULT_MARGIN, positions: [] };
  }
}

function saveState(userId: string, state: StoredState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(storageKey(userId), JSON.stringify(state));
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
        .sort((a, b) => b.price - a.price),
    };
  } catch {
    return null;
  }
}

function nextOrderId(): string {
  return `fut-${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
}

function nextPositionId(): string {
  return `pos-${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
}

function createNoopBrokerHost(): BrokerHost {
  return {
    factory: {
      createDelegate: <T extends (...args: unknown[]) => void>() => ({
        subscribe: () => {},
        unsubscribe: () => {},
        fire: (..._args: Parameters<T>) => {},
      }),
    },
    defaultContextMenuActions: async () => [],
    domUpdate: () => {},
    orderUpdate: () => {},
    positionUpdate: () => {},
    equityUpdate: () => {},
    plUpdate: () => {},
    individualPositionUpdate: () => {},
  };
}

export function createPaperFuturesBroker(deps: FuturesBrokerDeps): SarafyFuturesBroker {
  return new SarafyFuturesBroker(createNoopBrokerHost(), deps);
}

export class SarafyFuturesBroker {
  private _host: BrokerHost;
  private readonly _deps: FuturesBrokerDeps;
  private readonly _orders = new Map<string, TvOrder>();
  private readonly _executions: TvExecution[] = [];
  private readonly _domTimers = new Map<string, ReturnType<typeof setInterval>>();
  private _trackedPositionIds = new Set<string>();
  private _trackedIndividualIds = new Set<string>();
  private _positionSymbols = new Map<string, string>();
  private _state: StoredState;

  constructor(host: BrokerHost, deps: FuturesBrokerDeps) {
    this._host = host;
    this._deps = deps;
    this._state = loadState(deps.userId);
    for (const order of this._state.orders ?? []) {
      this._orders.set(order.id, {
        id: order.id,
        symbol: order.symbol,
        type: OrderType.Market,
        side: order.side,
        qty: order.qty,
        status: order.status,
        avgPrice: order.avgPrice,
        updateTime: order.updateTime,
      });
    }
    for (const exec of this._state.executions ?? []) {
      this._executions.push(exec);
    }
  }

  attachHost(host: BrokerHost): void {
    this._host = host;
    void this.pushFullChartState();
  }

  private computeNetPositions(): Array<{
    symbol: string;
    qty: number;
    side: number;
    avgPrice: number;
  }> {
    const map = new Map<
      string,
      { qty: number; side: number; avgPrice: number }
    >();

    for (const p of this._state.positions) {
      const net = map.get(p.symbol);
      if (!net) {
        map.set(p.symbol, { qty: p.qty, side: p.side, avgPrice: p.avgPrice });
        continue;
      }
      if (net.side === p.side) {
        const totalQty = net.qty + p.qty;
        net.avgPrice = (net.avgPrice * net.qty + p.avgPrice * p.qty) / totalQty;
        net.qty = totalQty;
      } else {
        const closeQty = Math.min(net.qty, p.qty);
        net.qty -= closeQty;
        const remain = p.qty - closeQty;
        if (net.qty <= 1e-8) {
          if (remain > 1e-8) {
            map.set(p.symbol, {
              qty: remain,
              side: p.side,
              avgPrice: p.avgPrice,
            });
          } else {
            map.delete(p.symbol);
          }
        }
      }
    }

    return [...map.entries()].map(([symbol, v]) => ({ symbol, ...v }));
  }

  private persist(): void {
    const orderHistory = [...this._orders.values()]
      .filter(
        (o) =>
          o.status === OrderStatus.Filled ||
          o.status === OrderStatus.Canceled ||
          o.status === OrderStatus.Rejected,
      )
      .map((o) => ({
        id: o.id,
        symbol: o.symbol,
        side: o.side,
        qty: o.qty,
        avgPrice: o.avgPrice,
        status: o.status,
        updateTime: o.updateTime,
      }));
  saveState(this._deps.userId, {
      marginUsdt: this._state.marginUsdt,
      positions: this._state.positions,
      orders: orderHistory,
      executions: [...this._executions],
    });
    this._deps.onStateChanged?.();
    this.refreshEquity();
  }

  private notional(qty: number, price: number): number {
    return (qty * price) / Math.max(1, this._deps.getLeverage());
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
    return [
      {
        id: "sarafy-futures",
        name: "Sarafy Futures (Paper)",
        currency: "USDT",
      },
    ];
  }

  currentAccount() {
    return "sarafy-futures";
  }

  accountManagerInfo() {
    return {
      accountTitle: "Futures Paper",
      summary: [
        { text: "Margin", wValue: 0, formatter: "fixed" as const },
        { text: "Lev", wValue: 0, formatter: "fixed" as const },
      ],
      orderColumns: [
        { label: "Symbol", id: "symbol", dataFields: ["symbol"] },
        { label: "Side", id: "side", dataFields: ["side"] },
        { label: "Qty", id: "qty", dataFields: ["qty"] },
        { label: "Avg", id: "avgPrice", dataFields: ["avgPrice"] },
        { label: "Status", id: "status", dataFields: ["status"] },
      ],
      positionColumns: [
        { label: "Symbol", id: "symbol", dataFields: ["symbol"] },
        { label: "Side", id: "side", dataFields: ["side"] },
        { label: "Qty", id: "qty", dataFields: ["qty"] },
        { label: "Entry", id: "avgPrice", dataFields: ["avgPrice"] },
        { label: "PnL", id: "unrealizedPl", dataFields: ["unrealizedPl"] },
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
    const out: TvPosition[] = [];
    for (const p of this.computeNetPositions()) {
      const mark = this._deps.getLastPrice(p.symbol) ?? p.avgPrice;
      const dir = p.side === Side.Buy ? 1 : -1;
      const pnl = (mark - p.avgPrice) * p.qty * dir;
      out.push({
        id: p.symbol,
        symbol: p.symbol,
        qty: p.qty,
        side: p.side,
        avgPrice: p.avgPrice,
        unrealizedPl: pnl,
      });
      this._host.plUpdate(p.symbol, pnl);
    }
    return out;
  }

  async individualPositions(): Promise<TvIndividualPosition[]> {
    return this._state.positions.map((p) => ({
      id: p.id,
      date: p.openTime,
      symbol: p.symbol,
      qty: p.qty,
      side: p.side,
      price: p.avgPrice,
      stopLoss: p.stopLoss,
      takeProfit: p.takeProfit,
    }));
  }

  async editIndividualPositionBrackets(
    individualPositionId: string,
    brackets: { stopLoss?: number; takeProfit?: number },
  ): Promise<void> {
    const pos = this._state.positions.find((p) => p.id === individualPositionId);
    if (!pos) return;
    pos.stopLoss = brackets.stopLoss;
    pos.takeProfit = brackets.takeProfit;
    this.syncBracketOrdersForPosition(pos);
    this.persist();
    await this.syncIndividualPositions();
    await this.pushNetPositions();
  }

  async editPositionBrackets(
    positionId: string,
    brackets: { stopLoss?: number; takeProfit?: number },
  ): Promise<void> {
    const legs = this._state.positions.filter(
      (p) => p.id === positionId || p.symbol === positionId,
    );
    if (legs.length === 0) return;
    for (const pos of legs) {
      pos.stopLoss = brackets.stopLoss;
      pos.takeProfit = brackets.takeProfit;
      this.syncBracketOrdersForPosition(pos);
    }
    this.persist();
    await this.syncIndividualPositions();
    await this.pushNetPositions();
  }

  private bracketTrigger(
    pos: StoredPosition,
    mark: number,
  ): "sl" | "tp" | null {
    const isLong = pos.side === Side.Buy;
    if (pos.stopLoss != null && Number.isFinite(pos.stopLoss)) {
      if (isLong && mark <= pos.stopLoss) return "sl";
      if (!isLong && mark >= pos.stopLoss) return "sl";
    }
    if (pos.takeProfit != null && Number.isFinite(pos.takeProfit)) {
      if (isLong && mark >= pos.takeProfit) return "tp";
      if (!isLong && mark <= pos.takeProfit) return "tp";
    }
    return null;
  }

  private maybeTriggerBrackets(): void {
    for (const pos of [...this._state.positions]) {
      const mark = this._deps.getLastPrice(pos.symbol) ?? pos.avgPrice;
      const triggered = this.bracketTrigger(pos, mark);
      if (triggered) {
        void this.executeBracketClose(pos.id, triggered, mark);
      }
    }
  }

  private async executeBracketClose(
    positionId: string,
    kind: "sl" | "tp",
    mark: number,
  ): Promise<void> {
    const pos = this._state.positions.find((p) => p.id === positionId);
    if (!pos) return;

    const filledId = kind === "sl" ? pos.slOrderId : pos.tpOrderId;
    const otherId = kind === "sl" ? pos.tpOrderId : pos.slOrderId;

    if (filledId) {
      const order = this._orders.get(filledId);
      if (order) {
        const filled: TvOrder = {
          ...order,
          status: OrderStatus.Filled,
          avgPrice: mark,
          updateTime: Date.now(),
        };
        this._orders.set(filledId, filled);
        this._host.orderUpdate(filled);
      }
    }

    if (otherId) {
      await this.cancelBracketOrder(otherId);
      if (kind === "sl") pos.tpOrderId = undefined;
      else pos.slOrderId = undefined;
    }

    await this.closePositionLeg(positionId, undefined, mark);
  }

  private async cancelBracketOrder(orderId: string): Promise<void> {
    const order = this._orders.get(orderId);
    if (!order) return;
    const canceled: TvOrder = {
      ...order,
      status: OrderStatus.Canceled,
      updateTime: Date.now(),
    };
    this._orders.set(orderId, canceled);
    this._host.orderUpdate(canceled);
  }

  private syncBracketOrdersForPosition(pos: StoredPosition): void {
    const closeSide = pos.side === Side.Buy ? Side.Sell : Side.Buy;
    const now = Date.now();

    if (pos.takeProfit != null && pos.takeProfit > 0) {
      const tpId = pos.tpOrderId ?? nextOrderId();
      pos.tpOrderId = tpId;
      const tpOrder: TvOrder = {
        id: tpId,
        symbol: pos.symbol,
        type: OrderType.Limit,
        side: closeSide,
        qty: pos.qty,
        status: OrderStatus.Working,
        limitPrice: pos.takeProfit,
        parentId: pos.id,
        parentType: ParentType.Position,
        updateTime: now,
      };
      this._orders.set(tpId, tpOrder);
      this._host.orderUpdate(tpOrder);
    } else if (pos.tpOrderId) {
      void this.cancelBracketOrder(pos.tpOrderId);
      pos.tpOrderId = undefined;
    }

    if (pos.stopLoss != null && pos.stopLoss > 0) {
      const slId = pos.slOrderId ?? nextOrderId();
      pos.slOrderId = slId;
      const slOrder: TvOrder = {
        id: slId,
        symbol: pos.symbol,
        type: OrderType.Stop,
        side: closeSide,
        qty: pos.qty,
        status: OrderStatus.Working,
        stopPrice: pos.stopLoss,
        parentId: pos.id,
        parentType: ParentType.Position,
        updateTime: now,
      };
      this._orders.set(slId, slOrder);
      this._host.orderUpdate(slOrder);
    } else if (pos.slOrderId) {
      void this.cancelBracketOrder(pos.slOrderId);
      pos.slOrderId = undefined;
    }
  }

  private cancelBracketOrdersForPosition(pos: StoredPosition): void {
    if (pos.tpOrderId) {
      void this.cancelBracketOrder(pos.tpOrderId);
      pos.tpOrderId = undefined;
    }
    if (pos.slOrderId) {
      void this.cancelBracketOrder(pos.slOrderId);
      pos.slOrderId = undefined;
    }
  }

  async executions(symbol: string): Promise<TvExecution[]> {
    if (!symbol) return [...this._executions];
    return this._executions.filter((e) => e.symbol === symbol);
  }

  async symbolInfo(symbol: string) {
    const price = this._deps.getLastPrice(symbol) ?? 1;
    const minTick = price >= 1000 ? 0.01 : price >= 1 ? 0.0001 : 0.000001;
    const [base, quote] = symbol.split("/");
    return {
      qty: { min: 0.001, max: 1_000_000, step: 0.001 },
      pipValue: minTick,
      pipSize: minTick,
      minTick,
      description: `${symbol} Perp`,
      currency: quote ?? "USDT",
      baseCurrency: base ?? "BTC",
      quoteCurrency: quote ?? "USDT",
      domVolumePrecision: 4,
    };
  }

  refreshEquity(): void {
    this.maybeTriggerBrackets();
    let equity = this._state.marginUsdt;
    for (const p of this._state.positions) {
      const mark = this._deps.getLastPrice(p.symbol) ?? p.avgPrice;
      const dir = p.side === Side.Buy ? 1 : -1;
      equity += (mark - p.avgPrice) * p.qty * dir;
    }
    this._host.equityUpdate(equity);
  }

  subscribeEquity() {
    this.refreshEquity();
  }

  unsubscribeEquity() {
    /* no-op */
  }

  subscribeDOM(symbol: string) {
    this.unsubscribeDOM(symbol);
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
  }

  async placeOrder(order: PreOrder) {
    const id = nextOrderId();
    const now = Date.now();
    const originalQty = order.qty;
    const price =
      order.currentQuotes?.ask ??
      order.currentQuotes?.bid ??
      this._deps.getLastPrice(order.symbol) ??
      0;

    if (price <= 0) throw new Error("Price unavailable");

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

    let openingQty = order.qty;
    const oppositeSide = order.side === Side.Buy ? Side.Sell : Side.Buy;
    for (const pos of this._state.positions) {
      if (pos.symbol !== order.symbol || pos.side !== oppositeSide) continue;
      openingQty -= Math.min(pos.qty, openingQty);
    }
    openingQty = Math.max(0, openingQty);
    const marginNeededForOpen = this.notional(openingQty, price);
    if (marginNeededForOpen > this._state.marginUsdt) {
      const rejected: TvOrder = {
        ...placing,
        status: OrderStatus.Rejected,
        updateTime: Date.now(),
      };
      this._orders.set(id, rejected);
      this._host.orderUpdate(rejected);
      throw new Error("Insufficient margin");
    }

    let remainingQty = order.qty;
    const opposites = this._state.positions.filter(
      (p) => p.symbol === order.symbol && p.side === oppositeSide,
    );

    for (const pos of opposites) {
      if (remainingQty <= 1e-8) break;
      const closeQty = Math.min(pos.qty, remainingQty);
      const dir = pos.side === Side.Buy ? 1 : -1;
      const realized = (price - pos.avgPrice) * closeQty * dir;
      this._state.marginUsdt += realized;
      pos.qty -= closeQty;
      remainingQty -= closeQty;
      if (pos.qty <= 1e-8) {
        this._state.positions = this._state.positions.filter((p) => p.id !== pos.id);
      }
    }

    if (remainingQty > 1e-8) {
      this._state.positions.push({
        id: nextPositionId(),
        symbol: order.symbol,
        qty: remainingQty,
        side: order.side,
        avgPrice: price,
        leverage: this._deps.getLeverage(),
        openTime: now,
      });
      this._state.marginUsdt -= this.notional(remainingQty, price);
    }

    const filled: TvOrder = {
      ...placing,
      status: OrderStatus.Filled,
      filledQty: originalQty,
      avgPrice: price,
      updateTime: Date.now(),
    };
    this._orders.set(id, filled);
    this._host.orderUpdate(filled);
    this._executions.push({
      id: `${id}-exec`,
      symbol: order.symbol,
      price,
      qty: originalQty,
      side: order.side,
      time: Date.now(),
    });

    this.persist();
    const execution = this._executions[this._executions.length - 1];
    this._host.executionUpdate?.(execution);
    await this.syncIndividualPositions();
    await this.pushNetPositions();
    return { orderId: id };
  }

  private async closePositionLeg(
    positionId: string,
    amount?: number,
    fillPrice?: number,
  ): Promise<void> {
    const pos = this._state.positions.find((p) => p.id === positionId);
    if (!pos) return;

    const closeQty =
      amount != null && amount > 0 ? Math.min(amount, pos.qty) : pos.qty;
    const price =
      fillPrice ?? this._deps.getLastPrice(pos.symbol) ?? pos.avgPrice;
    const dir = pos.side === Side.Buy ? 1 : -1;
    const realized = (price - pos.avgPrice) * closeQty * dir;
    this._state.marginUsdt += realized;

    const id = nextOrderId();
    const now = Date.now();
    const closeSide = pos.side === Side.Buy ? Side.Sell : Side.Buy;
    const filled: TvOrder = {
      id,
      symbol: pos.symbol,
      type: OrderType.Market,
      side: closeSide,
      qty: closeQty,
      status: OrderStatus.Filled,
      avgPrice: price,
      updateTime: now,
    };
    this._orders.set(id, filled);
    this._host.orderUpdate(filled);

    pos.qty -= closeQty;
    if (pos.qty <= 1e-8) {
      this.cancelBracketOrdersForPosition(pos);
      this._state.positions = this._state.positions.filter(
        (p) => p.id !== positionId,
      );
    } else {
      this.syncBracketOrdersForPosition(pos);
    }

    const execution: TvExecution = {
      id: `${id}-exec`,
      symbol: pos.symbol,
      price,
      qty: closeQty,
      side: closeSide,
      time: now,
    };
    this._executions.push(execution);
    this._host.executionUpdate?.(execution);
    this.persist();
    await this.syncIndividualPositions();
    await this.pushNetPositions();
  }

  async closePosition(positionId: string, amount?: number): Promise<void> {
    const byId = this._state.positions.find((p) => p.id === positionId);
    if (byId) {
      await this.closePositionLeg(positionId, amount);
      return;
    }
    const legs = this._state.positions.filter((p) => p.symbol === positionId);
    for (const leg of legs) {
      await this.closePositionLeg(leg.id);
    }
  }

  async closeIndividualPosition(
    individualPositionId: string,
    amount?: number,
  ): Promise<void> {
    await this.closePositionLeg(individualPositionId, amount);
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

  getMarginUsdt(): number {
    return this._state.marginUsdt;
  }

  getPaperSnapshot(): FuturesPaperSnapshot {
    let unrealizedPl = 0;
    let equity = this._state.marginUsdt;
    const positions: FuturesPaperPosition[] = [];

    for (const p of this._state.positions) {
      const mark = this._deps.getLastPrice(p.symbol) ?? p.avgPrice;
      const dir = p.side === Side.Buy ? 1 : -1;
      const pnl = (mark - p.avgPrice) * p.qty * dir;
      unrealizedPl += pnl;
      equity += pnl;
      positions.push({
        id: p.id,
        symbol: p.symbol,
        side: p.side,
        qty: p.qty,
        avgPrice: p.avgPrice,
        markPrice: mark,
        unrealizedPl: pnl,
        leverage: p.leverage,
        stopLoss: p.stopLoss,
        takeProfit: p.takeProfit,
      });
    }

    const orderHistory = [...this._orders.values()]
      .filter(
        (o) =>
          o.status === OrderStatus.Filled ||
          o.status === OrderStatus.Canceled ||
          o.status === OrderStatus.Rejected,
      )
      .sort((a, b) => (b.updateTime ?? 0) - (a.updateTime ?? 0));

    const executions = [...this._executions].sort((a, b) => b.time - a.time);

    return {
      marginUsdt: this._state.marginUsdt,
      equityUsdt: equity,
      unrealizedPl,
      positions,
      orderHistory,
      executions,
    };
  }

  async syncFromStorage(): Promise<void> {
    this._state = loadState(this._deps.userId);
    await this.pushFullChartState();
  }

  private async syncIndividualPositions(): Promise<void> {
    const individuals = await this.individualPositions();
    const currentIds = new Set<string>();

    for (const ip of individuals) {
      currentIds.add(ip.id);
      this._positionSymbols.set(ip.id, ip.symbol);
      this._host.individualPositionUpdate?.(ip);
    }

    for (const id of this._trackedIndividualIds) {
      if (!currentIds.has(id)) {
        this._host.individualPositionUpdate?.({
          id,
          date: 0,
          symbol: this._positionSymbols.get(id) ?? id,
          qty: 0,
          side: Side.Buy,
          price: 0,
        });
        this._positionSymbols.delete(id);
      }
    }
    this._trackedIndividualIds = currentIds;
  }

  private async pushNetPositions(): Promise<void> {
    this.refreshEquity();
    const positions = await this.positions();
    const currentIds = new Set<string>();

    for (const p of positions) {
      currentIds.add(p.id);
      this._host.positionUpdate(p);
      if (p.unrealizedPl != null) {
        this._host.plUpdate(p.id, p.unrealizedPl);
      }
    }

    for (const id of this._trackedPositionIds) {
      if (!currentIds.has(id)) {
        this._host.positionUpdate({
          id,
          symbol: id,
          qty: 0,
          side: Side.Buy,
          avgPrice: 0,
        });
      }
    }
    this._trackedPositionIds = currentIds;
    this._host.currentAccountUpdate?.();
  }

  async pushChartState(): Promise<void> {
    await this.syncIndividualPositions();
    await this.pushNetPositions();
  }

  async pushFullChartState(): Promise<void> {
    for (const order of this._orders.values()) {
      this._host.orderUpdate(order);
    }
    for (const exec of this._executions) {
      this._host.executionUpdate?.(exec);
    }
    for (const pos of this._state.positions) {
      if (pos.stopLoss != null || pos.takeProfit != null) {
        this.syncBracketOrdersForPosition(pos);
      }
    }
    await this.pushChartState();
  }

  resetPaperAccount(): void {
    for (const id of this._trackedIndividualIds) {
      this._host.individualPositionUpdate?.({
        id,
        date: 0,
        symbol: this._positionSymbols.get(id) ?? id,
        qty: 0,
        side: Side.Buy,
        price: 0,
      });
    }
    for (const id of this._trackedPositionIds) {
      this._host.positionUpdate({
        id,
        symbol: this._positionSymbols.get(id) ?? id,
        qty: 0,
        side: Side.Buy,
        avgPrice: 0,
      });
    }
    this._trackedPositionIds.clear();
    this._trackedIndividualIds.clear();
    this._positionSymbols.clear();
    this._state = { marginUsdt: DEFAULT_MARGIN, positions: [] };
    this._orders.clear();
    this._executions.length = 0;
    this.persist();
    this._host.currentAccountUpdate?.();
  }
}
