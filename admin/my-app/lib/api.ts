const FETCH_TIMEOUT_MS = 15_000;

function apiBase(): string {
  if (typeof window !== "undefined") {
    return "/api/backend";
  }
  return (
    process.env.NEST_API_URL?.replace(/\/$/, "") ??
    "http://127.0.0.1:5000/api/v1"
  );
}

export type AdminSession = {
  accessToken: string;
  admin: {
    id: string;
    email: string;
    fullName: string;
    roleCode: string;
    roleName: string;
    permissions: string[];
    totpEnabled?: boolean;
  };
};

export type AdminLogin2faRequired = {
  requires2fa: true;
  tempToken: string;
};

export type AdminLogin2faSetup = {
  requires2faSetup: true;
  setupToken: string;
  qrCodeDataUrl: string;
  otpauthUrl: string;
  setupKey: string;
};

export type AdminLoginResponse =
  | AdminSession
  | AdminLogin2faRequired
  | AdminLogin2faSetup;

export function isAdminSession(r: AdminLoginResponse): r is AdminSession {
  return "accessToken" in r;
}

export function saveAdminSession(data: AdminSession) {
  if (typeof window === "undefined") return;
  localStorage.setItem("adminToken", data.accessToken);
  localStorage.setItem("adminUser", JSON.stringify(data.admin));
}

export function clearAdminSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminUser");
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("adminToken");
}

export function getStoredAdmin(): AdminSession["admin"] | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("adminUser");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminSession["admin"];
  } catch {
    return null;
  }
}

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAdminToken();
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
      if (res.status === 401) clearAdminSession();
      const msg =
        typeof data.message === "string"
          ? data.message
          : Array.isArray(data.message)
            ? (data.message as string[]).join(" — ")
            : res.status === 502
              ? "سرور API در دسترس نیست"
              : `خطا (${res.status})`;
      throw new Error(msg);
    }
    return data as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function adminLogin(
  email: string,
  password: string,
): Promise<AdminLoginResponse> {
  return adminFetch<AdminLoginResponse>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function adminVerify2fa(
  tempToken: string,
  totpCode: string,
): Promise<AdminSession> {
  return adminFetch<AdminSession>("/admin/auth/verify-2fa", {
    method: "POST",
    body: JSON.stringify({ tempToken, totpCode }),
  });
}

export function adminSetup2fa(
  setupToken: string,
  totpCode: string,
): Promise<AdminSession> {
  return adminFetch<AdminSession>("/admin/auth/setup-2fa", {
    method: "POST",
    body: JSON.stringify({ setupToken, totpCode }),
  });
}

export type AdminDashboardStats = {
  totalUsers: number;
  sarafyUsers: number;
  pendingKyc: number;
  adminCount: number;
  supportOpenThreads: number;
  supportUnreadThreads?: number;
};

export function fetchAdminDashboardStats() {
  return adminFetch<AdminDashboardStats>("/admin/dashboard/stats");
}

export type CustomerUser = {
  id: string;
  phone: string;
  email: string | null;
  fullName: string;
  products: { product: string; active: boolean }[];
  kycLevel: number;
  kycStatus: string;
  createdAt: string;
  balanceToman?: string | null;
  registeredVia?: string | null;
};

export type AdminFiatDeposit = {
  id: string;
  userId: string;
  user: {
    id: string;
    fullName: string;
    phone: string;
    email: string | null;
  };
  gateway: string;
  gatewayLabel: string;
  status: string;
  amountToman: string;
  amountRial: string;
  refId: string | null;
  trackId: string | null;
  authority: string | null;
  failReason: string | null;
  paidAt: string | null;
  creditedAt: string | null;
  createdAt: string;
};

export function fetchCustomers(params?: {
  search?: string;
  page?: number;
  kycStatus?: string;
}) {
  const q = new URLSearchParams();
  if (params?.search) q.set("search", params.search);
  if (params?.page) q.set("page", String(params.page));
  if (params?.kycStatus) q.set("kycStatus", params.kycStatus);
  const qs = q.toString();
  return adminFetch<{
    items: CustomerUser[];
    total: number;
    page: number;
    pages: number;
  }>(`/admin/users${qs ? `?${qs}` : ""}`);
}

export function fetchAdminFiatDeposits(params?: {
  search?: string;
  page?: number;
  status?: string;
}) {
  const q = new URLSearchParams();
  if (params?.search) q.set("search", params.search);
  if (params?.page) q.set("page", String(params.page));
  if (params?.status) q.set("status", params.status);
  const qs = q.toString();
  return adminFetch<{
    items: AdminFiatDeposit[];
    total: number;
    page: number;
    pages: number;
  }>(`/admin/fiat/deposits${qs ? `?${qs}` : ""}`);
}

export type SupportThreadItem = {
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

export type SupportMessageItem = {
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

export function fetchSupportStats() {
  return adminFetch<{
    openThreads: number;
    unreadThreads: number;
    recentThreads: SupportThreadItem[];
  }>("/admin/support/stats");
}

export function fetchSupportThreads(limit = 50) {
  return adminFetch<SupportThreadItem[]>(
    `/admin/support/threads?limit=${limit}`,
  );
}

export function fetchSupportMessages(threadId: string) {
  return adminFetch<SupportMessageItem[]>(
    `/admin/support/threads/${threadId}/messages`,
  );
}

export function sendSupportReply(threadId: string, body: string) {
  return adminFetch<{ ok: boolean; message: SupportMessageItem }>(
    `/admin/support/threads/${threadId}/messages`,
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

export type TradableCategory = {
  id: string;
  assetClass: TradableAssetClass;
  slug: string;
  nameFa: string;
  nameEn: string;
  sortOrder: number;
  active: boolean;
  instrumentCount?: number;
};

export type TradableInstrument = {
  id: string;
  assetClass: TradableAssetClass;
  categoryId: string | null;
  category: { slug: string; nameFa: string; nameEn: string } | null;
  symbol: string;
  baseAsset: string;
  quoteAsset: string | null;
  nameFa: string;
  nameEn: string;
  status: "ACTIVE" | "INACTIVE" | "COMING_SOON";
  dataSource: string;
  externalSymbol: string | null;
  sortOrder: number;
  spotLive: boolean;
  spotPaper: boolean;
  futuresPaper: boolean;
  priceFeed: boolean;
  isHot: boolean;
  isNew: boolean;
};

export type TradableTaxonomy = {
  assetClasses: {
    code: TradableAssetClass;
    nameFa: string;
    nameEn: string;
    categories: TradableCategory[];
  }[];
};

const ASSET_CLASS_LABELS: Record<TradableAssetClass, string> = {
  CRYPTO: "ارز دیجیتال",
  FOREX: "فارکس",
  COMMODITY: "کامودیتی",
  STOCK_US: "سهام آمریکا",
  STOCK_IR: "سهام ایران",
};

export function tradableAssetClassLabel(c: TradableAssetClass) {
  return ASSET_CLASS_LABELS[c];
}

export function fetchTradableTaxonomy() {
  return adminFetch<TradableTaxonomy>("/admin/tradables/taxonomy");
}

export function fetchTradableCategories(assetClass?: TradableAssetClass) {
  const q = assetClass ? `?assetClass=${assetClass}` : "";
  return adminFetch<TradableCategory[]>(`/admin/tradables/categories${q}`);
}

export function fetchTradableInstruments(params?: {
  assetClass?: TradableAssetClass;
  categoryId?: string;
  search?: string;
}) {
  const q = new URLSearchParams();
  if (params?.assetClass) q.set("assetClass", params.assetClass);
  if (params?.categoryId) q.set("categoryId", params.categoryId);
  if (params?.search) q.set("search", params.search);
  const qs = q.toString();
  return adminFetch<TradableInstrument[]>(
    `/admin/tradables/instruments${qs ? `?${qs}` : ""}`,
  );
}

export function createTradableCategory(body: {
  assetClass: TradableAssetClass;
  slug: string;
  nameFa: string;
  nameEn: string;
  sortOrder?: number;
}) {
  return adminFetch<TradableCategory>("/admin/tradables/categories", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateTradableInstrument(
  id: string,
  body: Partial<{
    spotLive: boolean;
    spotPaper: boolean;
    futuresPaper: boolean;
    priceFeed: boolean;
    isHot: boolean;
    isNew: boolean;
    status: string;
    categoryId: string;
    iconUrl: string;
    nameFa: string;
    nameEn: string;
  }>,
) {
  return adminFetch<TradableInstrument>(`/admin/tradables/instruments/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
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

export type InstrumentAdminDetail = {
  instrument: TradableInstrument & { iconUrl?: string | null; iconResolved?: string };
  marketInfo: TradableMarketInfo | null;
  tradingParams: TradableTradingParams;
};

export function fetchInstrumentAdminDetail(symbolSlug: string, assetClass?: TradableAssetClass) {
  const q = assetClass ? `?assetClass=${assetClass}` : "";
  return adminFetch<InstrumentAdminDetail>(
    `/admin/tradables/instruments/by-symbol/${encodeURIComponent(symbolSlug)}${q}`,
  );
}

export function ensureTradableInstrument(symbol: string, assetClass?: TradableAssetClass) {
  return adminFetch<TradableInstrument>("/admin/tradables/instruments/ensure", {
    method: "POST",
    body: JSON.stringify({ symbol, assetClass }),
  });
}

export function updateInstrumentMarketInfo(id: string, body: Partial<TradableMarketInfo>) {
  return adminFetch<TradableMarketInfo>(`/admin/tradables/instruments/${id}/market-info`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function updateInstrumentTradingParams(id: string, body: Record<string, unknown>) {
  return adminFetch<TradableTradingParams>(
    `/admin/tradables/instruments/${id}/trading-params`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
  );
}
