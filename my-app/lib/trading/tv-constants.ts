/** TradingView Broker API numeric enums (charting_library.d.ts) */

export const ConnectionStatus = {
  Connected: 1,
  Connecting: 2,
  Disconnected: 3,
  Error: 4,
} as const;

export const Side = {
  Buy: 1,
  Sell: -1,
} as const;

export const OrderType = {
  Limit: 1,
  Market: 2,
  Stop: 3,
  StopLimit: 4,
} as const;

export const OrderStatus = {
  Canceled: 1,
  Filled: 2,
  Inactive: 3,
  Placing: 4,
  Rejected: 5,
  Working: 6,
} as const;

export const ParentType = {
  Order: 1,
  Position: 2,
} as const;
