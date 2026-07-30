import { resolveTvUserId } from "@/lib/trading/resolve-tv-user.server";
import {
  loadLineTools,
  saveLineTools,
} from "@/lib/trading/tv-chart-storage.server";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const layoutId = req.nextUrl.searchParams.get("layoutId") || undefined;
  const chartId = req.nextUrl.searchParams.get("chartId");
  if (!chartId) {
    return NextResponse.json({ message: "chartId required" }, { status: 400 });
  }
  const state = await loadLineTools(userId, layoutId, chartId);
  if (state == null) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  return NextResponse.json(state);
}

export async function POST(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    layoutId?: string;
    chartId: string | number;
    state: unknown;
  };
  await saveLineTools(userId, body.layoutId, body.chartId, body.state);
  return new NextResponse(null, { status: 204 });
}
