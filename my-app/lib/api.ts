const FETCH_TIMEOUT_MS = 15_000;

/** خطای HTTP از API — برای تفکیک 401 از خطاهای سرور */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isUnauthorizedError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 401;
}

function apiBase(): string {
  if (typeof window !== "undefined") {
    return "/api/backend";
  }
  return (
    process.env.NEST_API_URL?.replace(/\/$/, "") ??
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
    "http://127.0.0.1:5015/api/v1"
  );
}

export type ProductCode = "megavault" | "sarafy";

export type RegisterPayload = {
  product: ProductCode;
  fullName: string;
  email: string;
  password: string;
  phone?: string;
};

export type AuthResponse = {
  accessToken: string;
  user: {
    id: string;
    phone: string;
    email: string | null;
    fullName: string;
    products: string[];
    kycLevel: number;
    kycStatus: string;
    totpEnabled?: boolean;
  };
};

export type AuthLogin2faRequired = {
  requires2fa: true;
  tempToken: string;
};

export type AuthLogin2faSetup = {
  requires2faSetup: true;
  setupToken: string;
  qrCodeDataUrl: string;
  otpauthUrl: string;
  setupKey: string;
};

export type AuthLoginResponse =
  | AuthResponse
  | AuthLogin2faRequired
  | AuthLogin2faSetup;

export function isAuthSession(response: AuthLoginResponse): response is AuthResponse {
  return "accessToken" in response;
}

export type CapabilitiesResponse = {
  product: string;
  kycLevel: number;
  kycStatus: string;
  rejectionNote?: string | null;
  hasProduct: boolean;
  granted: { code: string; label: string }[];
  pending: {
    code: string;
    label: string;
    minKycLevel: number;
    currentLevel: number;
    missingDocs: { key: string; label: string }[];
  }[];
};

export function saveAuthSession(data: AuthResponse) {
  if (typeof window === "undefined") return;
  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("user", JSON.stringify(data.user));
  localStorage.setItem("authProduct", "sarafy");
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
  localStorage.removeItem("authProduct");
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

export function getStoredUser(): AuthResponse["user"] | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthResponse["user"];
  } catch {
    return null;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(`${apiBase()}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
    const raw = await res.text();
    let data: Record<string, unknown> = {};
    try {
      data = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    } catch {
      /* empty */
    }
    if (!res.ok) {
      if (res.status === 401) clearAuthSession();
      const msg =
        typeof data.message === "string"
          ? data.message
          : Array.isArray(data.message)
            ? (data.message as string[]).join(" — ")
            : res.status === 502
              ? "سرور API در دسترس نیست"
              : `خطا (${res.status})`;
      throw new ApiError(res.status, msg);
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(0, "پاسخی از API دریافت نشد (timeout).");
    }
    if (err instanceof TypeError) {
      throw new ApiError(0, "اتصال به سرور برقرار نشد.");
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export async function registerUser(
  payload: RegisterPayload,
): Promise<AuthLoginResponse> {
  return apiFetch<AuthLoginResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function checkPhoneExists(
  phone: string,
): Promise<{ exists: boolean }> {
  const data = await apiFetch<{ exists?: boolean | string }>(
    "/auth/check-phone",
    {
      method: "POST",
      body: JSON.stringify({ phone }),
    },
  );
  return { exists: data.exists === true || data.exists === "true" };
}

export async function checkEmailExists(
  email: string,
): Promise<{ exists: boolean }> {
  const data = await apiFetch<{ exists?: boolean | string }>(
    "/auth/check-email",
    {
      method: "POST",
      body: JSON.stringify({ email }),
    },
  );
  // فقط true واقعی — رشته‌هایی مثل "false" truthy هستند
  return { exists: data.exists === true || data.exists === "true" };
}

export type LoginPayload = {
  product: ProductCode;
  identifier: string;
  password: string;
};

export async function loginUser(payload: LoginPayload): Promise<AuthLoginResponse> {
  return apiFetch<AuthLoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function verifyUser2fa(
  tempToken: string,
  totpCode: string,
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/verify-2fa", {
    method: "POST",
    body: JSON.stringify({ tempToken, totpCode }),
  });
}

export function setupUser2fa(
  setupToken: string,
  totpCode: string,
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/setup-2fa", {
    method: "POST",
    body: JSON.stringify({ setupToken, totpCode }),
  });
}

export function fetchMe() {
  return apiFetch<AuthResponse["user"]>("/auth/me");
}

export function fetchCapabilities(product: ProductCode = "sarafy") {
  return apiFetch<CapabilitiesResponse>(
    `/auth/me/capabilities?product=${product}`,
  );
}

export type KycDocumentType =
  | "NATIONAL_ID"
  | "ID_CARD_FRONT"
  | "ID_CARD_BACK"
  | "SELFIE"
  | "VIDEO_KYC";

export type KycOverview = {
  level: number;
  status: string;
  rejectionNote?: string | null;
  documents: {
    id: string;
    type: string;
    status: string;
    mimeType: string;
    fileSize: number;
    createdAt: string;
  }[];
};

export function fetchMyKyc() {
  return apiFetch<KycOverview>("/identity/kyc/me");
}

/** multipart: file + type */
export async function uploadKycDocument(
  file: File,
  type: KycDocumentType,
): Promise<KycOverview["documents"][0]> {
  const token = getAuthToken();
  const form = new FormData();
  form.append("file", file);
  form.append("type", type);

  const res = await fetch("/api/backend/identity/kyc/documents", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new ApiError(
      res.status,
      typeof data.message === "string" ? data.message : "خطا در آپلود",
    );
  }
  return data as KycOverview["documents"][0];
}

export type SpotMarket = {
  id: string;
  base: string;
  quote: string;
  network: "TRON" | "BITCOIN" | null;
  status: "active" | "coming_soon" | "disabled";
  depositEnabled: boolean;
  withdrawEnabled: boolean;
  minWithdraw: string;
  description: string;
};

export type WalletBalance = {
  asset: string;
  network: string;
  available: string;
  status: "active" | "coming_soon";
};

export type FiatWalletOverview = {
  currency: string;
  balanceToman: string;
  balanceRial: string;
  account: {
    accountNumber: string;
    sheba: string | null;
    status: string;
  };
  gateways: { id: string; label: string; enabled: boolean }[];
  sandboxEnabled?: boolean;
  limits: { minToman: string; maxToman: string };
  devInstantCredit?: boolean;
  recentDeposits: FiatDepositRow[];
};

export type FiatDepositRow = {
  id: string;
  gateway: string;
  gatewayLabel: string;
  status: string;
  amountToman: string;
  amountRial: string;
  refId: string | null;
  failReason: string | null;
  createdAt: string;
  creditedAt: string | null;
};

export type WalletOverview = {
  fiat?: {
    currency: string;
    balanceToman: string;
    balanceRial: string;
    hasAccount: boolean;
    chargeEnabled: boolean;
  };
  balances: WalletBalance[];
  deposit: {
    network: string;
    address: string;
    assets: string[];
    note: string;
  } | null;
  markets: SpotMarket[];
};

export type CryptoDepositRow = {
  id: string;
  network: string;
  asset: string;
  txHash: string;
  amount: string;
  status: string;
  confirmations: number;
  requiredConfirmations: number;
  createdAt: string;
  creditedAt: string | null;
};

export function fetchSpotMarkets() {
  return apiFetch<{ markets: SpotMarket[]; updatedAt: string }>(
    "/exchange/spot/markets",
  );
}

export function fetchWalletOverview() {
  return apiFetch<WalletOverview>("/exchange/wallet");
}

export function fetchFiatWallet() {
  return apiFetch<FiatWalletOverview>("/exchange/fiat/wallet");
}

export function fetchFiatBuyRate() {
  return apiFetch<{
    rateToman: string;
    minToman: string;
    expiresInSec: number;
  }>("/exchange/fiat/buy-usdt/rate");
}

export function fetchFiatBuyQuote(amountToman: string) {
  const q = new URLSearchParams({ amountToman });
  return apiFetch<{
    amountToman: string;
    amountUsdt: string;
    rateToman: string;
    expiresInSec: number;
  }>(`/exchange/fiat/buy-usdt/quote?${q}`);
}

export function buyUsdtWithFiat(payload: { amountToman: string }) {
  return apiFetch<{
    purchaseId: string;
    amountToman: string;
    amountUsdt: string;
    rateToman: string;
    fiatBalanceToman: string;
    fiatBalanceRial: string;
    balances: { USDT: string; BTC: string; TRX: string };
  }>("/exchange/fiat/buy-usdt", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type QuickBuyUsdtQuote = {
  amountToman: string;
  amountUsdt: string;
  rateToman: string;
  marketRateToman: string;
  spreadPct: number;
  expiresInSec: number;
  network: string;
  asset: string;
};

export type QuickBuyUsdtRate = {
  marketRateToman: string;
  rateToman: string;
  spreadPct: number;
  asset: string;
  updatedAt: string;
};

export function fetchQuickBuyUsdtRate() {
  return apiFetch<QuickBuyUsdtRate>("/exchange/fiat/quick-buy-usdt/rate");
}

export function fetchQuickBuyUsdtQuote(params: {
  amountToman?: string;
  amountUsdt?: string;
}) {
  const q = new URLSearchParams();
  if (params.amountToman) q.set("amountToman", params.amountToman);
  if (params.amountUsdt) q.set("amountUsdt", params.amountUsdt);
  return apiFetch<QuickBuyUsdtQuote>(`/exchange/fiat/quick-buy-usdt/quote?${q}`);
}

export function executeQuickBuyUsdt(amountToman: string) {
  return apiFetch<{
    order: {
      id: string;
      status: string;
      amountToman: string;
      amountUsdt: string;
      rateToman: string;
      depositAddress: string;
      nobitexWithdrawId: number | null;
      nobitexStatus: string | null;
      blockchainUrl: string | null;
      createdAt: string;
    };
    message: string;
    fiatBalanceToman: string;
  }>("/exchange/fiat/quick-buy-usdt", {
    method: "POST",
    body: JSON.stringify({ amountToman }),
  });
}

export function fetchQuickBuyUsdtHistory() {
  return apiFetch<
    {
      id: string;
      status: string;
      amountToman: string;
      amountUsdt: string;
      rateToman: string;
      depositAddress: string;
      nobitexWithdrawId: number | null;
      nobitexStatus: string | null;
      errorMessage: string | null;
      createdAt: string;
    }[]
  >("/exchange/fiat/quick-buy-usdt/history");
}

export function createFiatDeposit(payload: {
  amountToman: string;
  gateway: "ZARINPAL" | "SIBPAL" | "SIPAL";
}) {
  return apiFetch<{
    deposit: FiatDepositRow;
    paymentUrl: string | null;
    devInstant?: boolean;
  }>("/exchange/fiat/deposits", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createFiatSandboxDeposit(payload: { amountToman: string }) {
  return apiFetch<{
    deposit: FiatDepositRow;
    paymentUrl: string | null;
    devInstant: boolean;
    sandbox?: boolean;
  }>("/exchange/fiat/deposits/sandbox", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchFiatDeposit(id: string) {
  return apiFetch<FiatDepositRow>(`/exchange/fiat/deposits/${id}`);
}

export function fetchFiatDeposits() {
  return apiFetch<{ deposits: FiatDepositRow[] }>("/exchange/fiat/deposits");
}

export type PayoutCardRow = {
  id: string;
  maskedNumber: string;
  last4: string;
  holderName: string;
  bankName: string | null;
  label: string | null;
  isDefault: boolean;
  status: string;
  createdAt: string;
};

export function fetchPayoutCards() {
  return apiFetch<{ cards: PayoutCardRow[] }>("/exchange/fiat/payout-cards");
}

export function createPayoutCard(payload: {
  cardNumber: string;
  holderName: string;
  bankName?: string;
  label?: string;
}) {
  return apiFetch<{ card: PayoutCardRow }>("/exchange/fiat/payout-cards", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function setDefaultPayoutCard(id: string) {
  return apiFetch<{ ok: boolean }>(`/exchange/fiat/payout-cards/${id}/default`, {
    method: "PATCH",
  });
}

export function deletePayoutCard(id: string) {
  return apiFetch<{ ok: boolean }>(`/exchange/fiat/payout-cards/${id}`, {
    method: "DELETE",
  });
}

export type FiatWithdrawalRow = {
  id: string;
  amountToman: string;
  amountRial: string;
  maskedCard: string;
  cardLast4: string;
  holderName: string;
  bankName: string | null;
  status: string;
  failReason: string | null;
  processedAt: string | null;
  createdAt: string;
};

export function fetchFiatWithdrawals() {
  return apiFetch<{ withdrawals: FiatWithdrawalRow[] }>(
    "/exchange/fiat/withdrawals",
  );
}

export function createFiatWithdrawal(payload: {
  cardId: string;
  amountToman: string;
}) {
  return apiFetch<{
    withdrawal: FiatWithdrawalRow;
    message: string;
    fiatBalanceToman: string;
  }>("/exchange/fiat/withdrawals", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function ensureDepositAddress() {
  return apiFetch<{
    network: string;
    address: string;
    assets: string[];
  }>("/exchange/wallet/deposit-address", { method: "POST" });
}

export function fetchDeposits() {
  return apiFetch<CryptoDepositRow[]>("/exchange/wallet/deposits");
}

export function fetchWithdrawals() {
  return apiFetch<
    {
      id: string;
      network: string;
      asset: string;
      toAddress: string;
      amount: string;
      status: string;
      txHash: string | null;
      createdAt: string;
    }[]
  >("/exchange/wallet/withdrawals");
}

export function requestWithdraw(payload: {
  asset: "USDT" | "TRX" | "BTC";
  toAddress: string;
  amount: string;
}) {
  return apiFetch<{
    id: string;
    status: string;
    txHash?: string;
    message: string;
  }>("/exchange/wallet/withdraw", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchSarafyOverview() {
  return apiFetch<{
    wallets: { asset: string; network: string; balance: string; status: string }[];
    spot: { markets: SpotMarket[]; comingSoon: SpotMarket[] };
  }>("/exchange/sarafy/overview");
}

export type LedgerSummary = {
  balances: { USDT: string; BTC: string; TRX: string };
  recent: {
    id: string;
    asset: string;
    type: string;
    amount: string;
    balanceAfter: string;
    memo: string | null;
    createdAt: string;
  }[];
};

export function fetchLedger() {
  return apiFetch<LedgerSummary>("/exchange/ledger");
}

export function fetchSwapPairs() {
  return apiFetch<{
    pairs: {
      id: string;
      from: string;
      to: string;
      active: boolean;
      minFromAmount: string;
    }[];
    orderBookComingSoon: boolean;
  }>("/exchange/swap/pairs");
}

export function fetchSwapQuote(from: string, to: string, amount: string) {
  const q = new URLSearchParams({ from, to, amount });
  return apiFetch<{
    from: string;
    to: string;
    fromAmount: string;
    toAmount: string;
    price: string;
    priceSource: string;
    expiresInSec: number;
  }>(`/exchange/swap/quote?${q}`);
}

export function executeSwap(payload: {
  fromAsset: "USDT" | "BTC" | "TRX";
  toAsset: "USDT" | "BTC" | "TRX";
  amount: string;
}) {
  return apiFetch<{
    trade: {
      id: string;
      from: string;
      to: string;
      fromAmount: string;
      toAmount: string;
      price: string;
      createdAt: string;
    };
    balances: { USDT: string; BTC: string; TRX: string };
  }>("/exchange/swap", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchSwapHistory() {
  return apiFetch<
    {
      id: string;
      from: string;
      to: string;
      fromAmount: string;
      toAmount: string;
      price: string;
      createdAt: string;
    }[]
  >("/exchange/swap/history");
}

export type SupportThread = {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  subject: string | null;
  status: "open" | "closed";
  lastMessage: string | null;
  lastMessageAt: string | null;
  adminUnread: number;
  userUnread: number;
  createdAt: string;
};

export type SupportMessage = {
  id: string;
  threadId: string;
  senderType: "user" | "admin";
  senderAdminId: string | null;
  senderName: string | null;
  body: string;
  createdAt: string;
  readAt: string | null;
  isRead: boolean;
};

export function fetchSupportThread() {
  return apiFetch<SupportThread | null>("/support/thread");
}

export function createSupportThread(subject: string, body: string) {
  return apiFetch<{ thread: SupportThread; message: SupportMessage }>(
    "/support/thread",
    {
      method: "POST",
      body: JSON.stringify({ subject, body }),
    },
  );
}

export function fetchSupportMessages(threadId: string) {
  return apiFetch<SupportMessage[]>(`/support/thread/${threadId}/messages`);
}

export function sendSupportMessage(threadId: string, body: string) {
  return apiFetch<{ ok: boolean; message?: SupportMessage }>(
    `/support/thread/${threadId}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ body }),
    },
  );
}

export type TradableAssetClass =
  | "CRYPTO"
  | "FOREX"
  | "COMMODITY"
  | "STOCK_US"
  | "STOCK_IR";

export type MarketsInstrument = {
  id: string;
  assetClass: TradableAssetClass;
  categoryId: string | null;
  category: { slug: string; nameFa: string; nameEn: string } | null;
  symbol: string;
  baseAsset: string;
  quoteAsset: string | null;
  nameFa: string;
  nameEn: string;
  status: string;
  spotLive: boolean;
  spotPaper: boolean;
  isHot: boolean;
  isNew: boolean;
  priceFeed: boolean;
};

export type MarketsOverview = {
  taxonomy: {
    assetClasses: {
      code: TradableAssetClass;
      nameFa: string;
      nameEn: string;
      categories: { slug: string; nameFa: string; nameEn: string }[];
    }[];
  };
  widgets: {
    hot: MarketsInstrument[];
    new: MarketsInstrument[];
  };
  instruments: MarketsInstrument[];
  total: number;
};

export function fetchMarketsOverview(params?: {
  assetClass?: TradableAssetClass;
  category?: string;
}) {
  const q = new URLSearchParams();
  if (params?.assetClass) q.set("assetClass", params.assetClass);
  if (params?.category) q.set("category", params.category);
  const qs = q.toString();
  return apiFetch<MarketsOverview>(`/markets/overview${qs ? `?${qs}` : ""}`);
}

export type TradableMarketInfo = {
  rank: number | null;
  marketCapUsd: string | null;
  fullyDilutedCapUsd: string | null;
  volume24hUsd: string | null;
  circulatingSupply: string | null;
  totalSupply: string | null;
  platformConcentration: string | null;
  historicalHighUsd: string | null;
  historicalHighAt: string | null;
  historicalLowUsd: string | null;
  historicalLowAt: string | null;
  introFa: string | null;
  introEn: string | null;
  websiteUrl: string | null;
  explorerUrl: string | null;
  prospectusUrl: string | null;
  admissionsUrl: string | null;
};

export type TradableTradingParams = {
  minLeverage: number;
  maxLeverage: number;
  makerCommissionPct: string;
  takerCommissionPct: string;
  minTradeAmount: string | null;
  maxTradeAmount: string | null;
  minNotionalUsd: string | null;
  maxNotionalUsd: string | null;
  pricePrecision: number;
  qtyPrecision: number;
  minPriceMovement: string | null;
  limitBuyCapPct: string | null;
  limitSellFloorPct: string | null;
  maxOpenOrders: number;
  liquidationFeePct: string | null;
  marketOrderCapPct: string | null;
};

export type SquarePost = {
  id: string;
  authorName: string;
  body: string;
  likes: number;
  createdAt: string;
};

export type TradableNewsItem = {
  id: string;
  title: string;
  summary: string | null;
  source: string | null;
  url: string | null;
  publishedAt: string;
};

export type InstrumentDetail = {
  instrument: MarketsInstrument & {
    iconUrl: string | null;
    iconResolved: string;
    registered: boolean;
  };
  marketInfo: TradableMarketInfo | null;
  tradingParams: TradableTradingParams;
  squarePreview: SquarePost[];
  newsPreview: TradableNewsItem[];
  registered: boolean;
};

export function fetchInstrumentDetail(symbolSlug: string, assetClass?: TradableAssetClass) {
  const q = assetClass ? `?assetClass=${assetClass}` : "";
  return apiFetch<InstrumentDetail>(`/markets/instruments/${encodeURIComponent(symbolSlug)}${q}`);
}

export function fetchInstrumentSquare(symbolSlug: string, assetClass?: TradableAssetClass) {
  const q = assetClass ? `?assetClass=${assetClass}` : "";
  return apiFetch<{ posts: SquarePost[]; registered: boolean }>(
    `/markets/instruments/${encodeURIComponent(symbolSlug)}/square${q}`,
  );
}

export function postInstrumentSquare(symbolSlug: string, body: string, assetClass?: TradableAssetClass) {
  const q = assetClass ? `?assetClass=${assetClass}` : "";
  return apiFetch<SquarePost>(`/markets/instruments/${encodeURIComponent(symbolSlug)}/square${q}`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export function fetchInstrumentNews(symbolSlug: string, assetClass?: TradableAssetClass) {
  const q = assetClass ? `?assetClass=${assetClass}` : "";
  return apiFetch<TradableNewsItem[]>(
    `/markets/instruments/${encodeURIComponent(symbolSlug)}/news${q}`,
  );
}

export type TalaMarketQuote = {
  symbol: string;
  label: string;
  unit: "usd" | "irt";
  price: number;
  change24h: number;
  high24h?: number;
  low24h?: number;
  source: string;
  updatedAt: string;
};

export function fetchTalaMarketPrices() {
  return apiFetch<{
    quotes: TalaMarketQuote[];
    source: string;
    updatedAt: string;
  }>("/tala/market/prices");
}

export function fetchTalaCatalog() {
  return apiFetch<{
    catalog: Record<
      string,
      { key: string; label: string; itemCount: number; purity: string; status: string }
    >;
    categories: Array<{
      key: string;
      label: string;
      itemCount: number;
      purity: string;
      status: string;
    }>;
    modes: Array<{ key: string; label: string; description: string }>;
  }>("/tala/catalog");
}
