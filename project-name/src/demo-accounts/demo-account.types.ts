export type DemoAccountProduct = 'futures_paper' | 'spot_paper';

export type DemoAccount = {
  id: string;
  userId: string;
  projectName: string;
  product: DemoAccountProduct;
  balanceUsdt: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
