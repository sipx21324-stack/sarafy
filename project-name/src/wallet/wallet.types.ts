export type WalletBalancesResponse = {
  toman: {
    currency: 'IRT';
    balance: string;
    balanceRial: string;
    label: 'تومان';
  };
  usdt: {
    asset: 'USDT';
    network: 'TRON';
    balance: string;
    label: 'تتر';
    status: 'active' | 'coming_soon';
  };
  updatedAt: string;
};
