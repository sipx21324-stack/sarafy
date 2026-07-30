import { getAuthToken } from "@/lib/api";

type ChartMeta = {
  id: string | number;
  name: string;
  symbol: string;
  resolution: string;
  timestamp: number;
};

type ChartPayload = {
  id?: string | number;
  name: string;
  symbol: string;
  resolution: string;
  content: string;
};

function authHeaders(): HeadersInit {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseError(res: Response): Promise<never> {
  const text = await res.text().catch(() => "");
  throw new Error(text || `HTTP ${res.status}`);
}

/** TradingView save_load_adapter — sync layouts/drawings via /api/tv/* */
export function createTvSaveLoadAdapter() {
  return {
    getAllCharts(): Promise<ChartMeta[]> {
      return fetch("/api/tv/charts", {
        cache: "no-store",
        headers: authHeaders(),
      })
        .then((res) => (res.ok ? res.json() : parseError(res)))
        .then((rows: ChartMeta[]) =>
          rows.map((r) => ({
            ...r,
            id: r.id,
          })),
        );
    },

    removeChart(id: string | number): Promise<void> {
      return fetch(`/api/tv/charts/${encodeURIComponent(String(id))}`, {
        method: "DELETE",
        headers: authHeaders(),
      }).then((res) => (res.ok ? undefined : parseError(res)));
    },

    saveChart(chartData: ChartPayload): Promise<string> {
      return fetch("/api/tv/charts", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(chartData),
      })
        .then((res) => (res.ok ? res.json() : parseError(res)))
        .then((body: { id: string }) => body.id);
    },

    getChartContent(chartId: number): Promise<string> {
      return fetch(
        `/api/tv/charts/${encodeURIComponent(String(chartId))}`,
        { cache: "no-store", headers: authHeaders() },
      )
        .then((res) => (res.ok ? res.json() : parseError(res)))
        .then((body: { content: string }) => body.content);
    },

    getAllStudyTemplates(): Promise<{ name: string }[]> {
      return fetch("/api/tv/study-templates", {
        cache: "no-store",
        headers: authHeaders(),
      }).then((res) => (res.ok ? res.json() : parseError(res)));
    },

    removeStudyTemplate(info: { name: string }): Promise<void> {
      return fetch("/api/tv/study-templates", {
        method: "DELETE",
        headers: authHeaders(),
        body: JSON.stringify(info),
      }).then((res) => (res.ok ? undefined : parseError(res)));
    },

    saveStudyTemplate(data: { name: string; content: string }): Promise<void> {
      return fetch("/api/tv/study-templates", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(data),
      }).then((res) => (res.ok ? undefined : parseError(res)));
    },

    getStudyTemplateContent(info: { name: string }): Promise<string> {
      const q = new URLSearchParams({ name: info.name });
      return fetch(`/api/tv/study-templates?${q}`, {
        cache: "no-store",
        headers: authHeaders(),
      })
        .then((res) => (res.ok ? res.json() : parseError(res)))
        .then((body: { content: string }) => body.content);
    },

    getDrawingTemplates(toolName: string): Promise<string[]> {
      const q = new URLSearchParams({ toolName });
      return fetch(`/api/tv/drawing-templates?${q}`, {
        cache: "no-store",
        headers: authHeaders(),
      }).then((res) => (res.ok ? res.json() : parseError(res)));
    },

    loadDrawingTemplate(toolName: string, templateName: string): Promise<string> {
      const q = new URLSearchParams({ toolName, name: templateName });
      return fetch(`/api/tv/drawing-templates?${q}`, {
        cache: "no-store",
        headers: authHeaders(),
      })
        .then((res) => (res.ok ? res.json() : parseError(res)))
        .then((body: { content: string }) => body.content);
    },

    removeDrawingTemplate(toolName: string, templateName: string): Promise<void> {
      return fetch("/api/tv/drawing-templates", {
        method: "DELETE",
        headers: authHeaders(),
        body: JSON.stringify({ toolName, name: templateName }),
      }).then((res) => (res.ok ? undefined : parseError(res)));
    },

    saveDrawingTemplate(
      toolName: string,
      templateName: string,
      content: string,
    ): Promise<void> {
      return fetch("/api/tv/drawing-templates", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ toolName, name: templateName, content }),
      }).then((res) => (res.ok ? undefined : parseError(res)));
    },

    getAllChartTemplates(): Promise<string[]> {
      return Promise.resolve([]);
    },

    getChartTemplateContent(_templateName: string): Promise<never> {
      return Promise.reject(new Error("chart templates not configured"));
    },

    saveChartTemplate(_newName: string, _theme: unknown): Promise<void> {
      return Promise.resolve();
    },

    removeChartTemplate(_templateName: string): Promise<void> {
      return Promise.resolve();
    },

    saveLineToolsAndGroups(
      layoutId: string | undefined,
      chartId: string | number,
      state: unknown,
    ): Promise<void> {
      return fetch("/api/tv/line-tools", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ layoutId, chartId, state }),
      }).then((res) => (res.ok ? undefined : parseError(res)));
    },

    loadLineToolsAndGroups(
      layoutId: string | undefined,
      chartId: string | number,
    ): Promise<unknown | null> {
      const q = new URLSearchParams({
        layoutId: layoutId ?? "",
        chartId: String(chartId),
      });
      return fetch(`/api/tv/line-tools?${q}`, {
        cache: "no-store",
        headers: authHeaders(),
      }).then((res) => {
        if (res.status === 404) return null;
        return res.ok ? res.json() : parseError(res);
      });
    },
  };
}
