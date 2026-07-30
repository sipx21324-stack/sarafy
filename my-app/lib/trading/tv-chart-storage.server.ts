import fs from "fs/promises";
import path from "path";

const ROOT = path.join(process.cwd(), ".data/tv-charts");

export type StoredChart = {
  id: string;
  name: string;
  symbol: string;
  resolution: string;
  timestamp: number;
  content: string;
};

export type StoredStudyTemplate = {
  name: string;
  content: string;
};

export type StoredDrawingTemplate = {
  toolName: string;
  name: string;
  content: string;
};

async function userRoot(userId: string): Promise<string> {
  const dir = path.join(ROOT, userId);
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await fs.writeFile(file, JSON.stringify(data), "utf8");
}

export async function listCharts(userId: string): Promise<StoredChart[]> {
  const dir = await userRoot(userId);
  return readJson<StoredChart[]>(path.join(dir, "charts.json"), []);
}

export async function saveChart(
  userId: string,
  chart: Omit<StoredChart, "timestamp"> & { timestamp?: number },
): Promise<string> {
  const charts = await listCharts(userId);
  const id = chart.id || crypto.randomUUID();
  const next: StoredChart = {
    id,
    name: chart.name,
    symbol: chart.symbol,
    resolution: chart.resolution,
    content: chart.content,
    timestamp: chart.timestamp ?? Date.now(),
  };
  const filtered = charts.filter((c) => c.id !== id);
  filtered.push(next);
  filtered.sort((a, b) => b.timestamp - a.timestamp);
  await writeJson(path.join(await userRoot(userId), "charts.json"), filtered);
  return id;
}

export async function getChartContent(
  userId: string,
  chartId: string,
): Promise<string | null> {
  const charts = await listCharts(userId);
  return charts.find((c) => c.id === chartId)?.content ?? null;
}

export async function removeChart(
  userId: string,
  chartId: string,
): Promise<void> {
  const charts = await listCharts(userId);
  await writeJson(
    path.join(await userRoot(userId), "charts.json"),
    charts.filter((c) => c.id !== chartId),
  );
}

export async function listStudyTemplates(
  userId: string,
): Promise<StoredStudyTemplate[]> {
  const dir = await userRoot(userId);
  return readJson<StoredStudyTemplate[]>(
    path.join(dir, "study-templates.json"),
    [],
  );
}

export async function saveStudyTemplate(
  userId: string,
  tpl: StoredStudyTemplate,
): Promise<void> {
  const list = await listStudyTemplates(userId);
  const next = list.filter((t) => t.name !== tpl.name);
  next.push(tpl);
  await writeJson(
    path.join(await userRoot(userId), "study-templates.json"),
    next,
  );
}

export async function removeStudyTemplate(
  userId: string,
  name: string,
): Promise<void> {
  const list = await listStudyTemplates(userId);
  await writeJson(
    path.join(await userRoot(userId), "study-templates.json"),
    list.filter((t) => t.name !== name),
  );
}

export async function getStudyTemplate(
  userId: string,
  name: string,
): Promise<StoredStudyTemplate | null> {
  const list = await listStudyTemplates(userId);
  return list.find((t) => t.name === name) ?? null;
}

export async function listDrawingTemplates(
  userId: string,
): Promise<StoredDrawingTemplate[]> {
  const dir = await userRoot(userId);
  return readJson<StoredDrawingTemplate[]>(
    path.join(dir, "drawing-templates.json"),
    [],
  );
}

export async function saveDrawingTemplate(
  userId: string,
  tpl: StoredDrawingTemplate,
): Promise<void> {
  const list = await listDrawingTemplates(userId);
  const next = list.filter(
    (t) => !(t.toolName === tpl.toolName && t.name === tpl.name),
  );
  next.push(tpl);
  await writeJson(
    path.join(await userRoot(userId), "drawing-templates.json"),
    next,
  );
}

export async function removeDrawingTemplate(
  userId: string,
  toolName: string,
  name: string,
): Promise<void> {
  const list = await listDrawingTemplates(userId);
  await writeJson(
    path.join(await userRoot(userId), "drawing-templates.json"),
    list.filter((t) => !(t.toolName === toolName && t.name === name)),
  );
}

export async function getDrawingTemplate(
  userId: string,
  toolName: string,
  name: string,
): Promise<string | null> {
  const list = await listDrawingTemplates(userId);
  return (
    list.find((t) => t.toolName === toolName && t.name === name)?.content ??
    null
  );
}

function lineToolsKey(
  layoutId: string | undefined,
  chartId: string | number,
): string {
  return `${layoutId ?? "default"}__${chartId}`;
}

export async function saveLineTools(
  userId: string,
  layoutId: string | undefined,
  chartId: string | number,
  state: unknown,
): Promise<void> {
  const dir = path.join(await userRoot(userId), "line-tools");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${lineToolsKey(layoutId, chartId)}.json`);
  await writeJson(file, state);
}

export async function loadLineTools(
  userId: string,
  layoutId: string | undefined,
  chartId: string | number,
): Promise<unknown | null> {
  const file = path.join(
    await userRoot(userId),
    "line-tools",
    `${lineToolsKey(layoutId, chartId)}.json`,
  );
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}
