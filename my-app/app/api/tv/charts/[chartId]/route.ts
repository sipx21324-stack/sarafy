import { resolveTvUserId } from "@/lib/trading/resolve-tv-user.server";
import {
  getChartContent,
  removeChart,
} from "@/lib/trading/tv-chart-storage.server";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ chartId: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { chartId } = await ctx.params;
  const content = await getChartContent(userId, chartId);
  if (content == null) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ content });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { chartId } = await ctx.params;
  await removeChart(userId, chartId);
  return new NextResponse(null, { status: 204 });
}
