/** Shared swap trade shape from API / broker history */
export type SwapTradeRecord = {
  id: string;
  from: string;
  to: string;
  fromAmount: string;
  toAmount: string;
  price: string;
  createdAt: string;
};
