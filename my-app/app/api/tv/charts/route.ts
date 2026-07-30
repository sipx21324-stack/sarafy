import { resolveTvUserId } from "@/lib/trading/resolve-tv-user.server";
import {
  listCharts,
  removeChart,
  saveChart,
} from "@/lib/trading/tv-chart-storage.server";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const charts = await listCharts(userId);
  return NextResponse.json(
    charts.map(({ id, name, symbol, resolution, timestamp }) => ({
      id,
      name,
      symbol,
      resolution,
      timestamp,
    })),
  );
}

export async function POST(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    id?: string | number;
    name: string;
    symbol: string;
    resolution: string;
    content: string;
  };
  const id = await saveChart(userId, {
    ...(body.id != null ? { id: String(body.id) } : {}),
    name: body.name,
    symbol: body.symbol,
    resolution: body.resolution,
    content: body.content,
  });
  return NextResponse.json({ id });
}
