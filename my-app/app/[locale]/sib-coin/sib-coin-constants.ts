/** تاریخ عرضه اولیه (TGE) — قابل استفاده در سرور و کلاینت */
export const SIB_COIN_LAUNCH_ISO = "2026-06-09T08:30:00.000Z";

export function formatLaunchDateFa(iso = SIB_COIN_LAUNCH_ISO): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "به‌زودی";
  }
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 16).replace("T", " ");
  }
}
