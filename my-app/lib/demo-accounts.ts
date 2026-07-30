import { ApiError, getAuthToken } from "@/lib/api";

export type DemoAccountProduct = "futures_paper" | "spot_paper";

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

function demoApiBase(): string {
  if (typeof window !== "undefined") return "/api/backend";
  return (
    process.env.DEMO_ACCOUNTS_API_URL?.replace(/\/$/, "") ??
    process.env.NEST_API_URL?.replace(/\/$/, "") ??
    "http://127.0.0.1:5015/api/v1"
  );
}

async function demoRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${demoApiBase()}/${path.replace(/^\//, "")}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let json: { message?: string } | null = null;
  try {
    json = text ? (JSON.parse(text) as { message?: string }) : null;
  } catch {
    /* ignore */
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      json?.message ?? (text || `HTTP ${res.status}`),
    );
  }

  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

export function fetchDemoAccounts() {
  return demoRequest<DemoAccount[]>("demo-accounts");
}

export function fetchActiveDemoAccount() {
  return demoRequest<DemoAccount | null>("demo-accounts/active");
}

export function createDemoAccount(projectName: string, product?: DemoAccountProduct) {
  return demoRequest<DemoAccount>("demo-accounts", {
    method: "POST",
    body: JSON.stringify({ projectName, product }),
  });
}

export function selectDemoAccount(id: string) {
  return demoRequest<DemoAccount>(`demo-accounts/${encodeURIComponent(id)}/select`, {
    method: "PATCH",
  });
}

export function resetDemoAccount(id: string) {
  return demoRequest<DemoAccount>(`demo-accounts/${encodeURIComponent(id)}/reset`, {
    method: "PATCH",
  });
}

export function deleteDemoAccount(id: string) {
  return demoRequest<void>(`demo-accounts/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
