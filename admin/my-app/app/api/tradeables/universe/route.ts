import { NextResponse } from "next/server";
import { fetchBrokerUniversePage } from "@/lib/zero-market";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page") ?? 1);
  const limit = Number(searchParams.get("limit") ?? 50);
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;

  try {
    const body = await fetchBrokerUniversePage({
      page: Number.isFinite(page) ? page : 1,
      limit: Number.isFinite(limit) ? limit : 50,
      q,
      category: category && category !== "all" ? category : undefined,
      spotOnly: true,
    });
    return NextResponse.json(body, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Zero Market unavailable";
    return NextResponse.json({ message }, { status: 502 });
  }
}
