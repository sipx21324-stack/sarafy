import { resolveTvUserId } from "@/lib/trading/resolve-tv-user.server";
import {
  getDrawingTemplate,
  listDrawingTemplates,
  removeDrawingTemplate,
  saveDrawingTemplate,
} from "@/lib/trading/tv-chart-storage.server";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const toolName = req.nextUrl.searchParams.get("toolName");
  const name = req.nextUrl.searchParams.get("name");

  if (toolName && name) {
    const content = await getDrawingTemplate(userId, toolName, name);
    if (content == null) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ content });
  }

  if (toolName) {
    const list = await listDrawingTemplates(userId);
    return NextResponse.json(
      list.filter((t) => t.toolName === toolName).map((t) => t.name),
    );
  }

  return NextResponse.json([]);
}

export async function POST(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    toolName: string;
    name: string;
    content: string;
  };
  await saveDrawingTemplate(userId, body);
  return new NextResponse(null, { status: 204 });
}

export async function DELETE(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { toolName: string; name: string };
  await removeDrawingTemplate(userId, body.toolName, body.name);
  return new NextResponse(null, { status: 204 });
}
