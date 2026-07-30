import { resolveTvUserId } from "@/lib/trading/resolve-tv-user.server";
import {
  getStudyTemplate,
  listStudyTemplates,
  removeStudyTemplate,
  saveStudyTemplate,
} from "@/lib/trading/tv-chart-storage.server";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const name = req.nextUrl.searchParams.get("name");
  if (name) {
    const tpl = await getStudyTemplate(userId, name);
    if (!tpl) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ content: tpl.content });
  }
  const list = await listStudyTemplates(userId);
  return NextResponse.json(list.map((t) => ({ name: t.name })));
}

export async function POST(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { name: string; content: string };
  await saveStudyTemplate(userId, body);
  return new NextResponse(null, { status: 204 });
}

export async function DELETE(req: NextRequest) {
  const userId = await resolveTvUserId(req);
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { name: string };
  await removeStudyTemplate(userId, body.name);
  return new NextResponse(null, { status: 204 });
}
