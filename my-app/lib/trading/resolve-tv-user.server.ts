import type { NextRequest } from "next/server";

const NEST_BASE =
  process.env.NEST_API_URL?.replace(/\/$/, "") ??
  "http://127.0.0.1:5000/api/v1";

export async function resolveTvUserId(req: NextRequest): Promise<string | null> {
  const auth = req.headers.get("authorization");
  if (!auth) return null;

  try {
    const res = await fetch(`${NEST_BASE}/auth/me`, {
      headers: { authorization: auth },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string };
    return user.id ?? null;
  } catch {
    return null;
  }
}
