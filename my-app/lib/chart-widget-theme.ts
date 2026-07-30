import type { ChartThemeConfig } from "@/lib/chart-theme";

type ChartWidgetThemeApi = {
  changeTheme?: (theme: "light" | "dark") => Promise<void>;
  applyOverrides?: (overrides: Record<string, string>) => void;
};

/** Update TV widget theme without remounting the chart. */
export function applyChartWidgetTheme(
  widget: ChartWidgetThemeApi | null | undefined,
  config: ChartThemeConfig,
): void {
  if (!widget) return;
  void widget.changeTheme?.(config.theme).then(() => {
    widget.applyOverrides?.(config.overrides);
  });
}
