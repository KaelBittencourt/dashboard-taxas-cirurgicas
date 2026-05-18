import { Record } from "@/lib/sheet";
import { rateBadge } from "@/lib/analytics";
import { Medal } from "lucide-react";

interface Row {
  label: string;
  planned: number;
  performed: number;
  missed: number;
  cancelled: number;
}

export function Ranking({
  records,
  by,
  metric,
  title,
}: {
  records: Record[];
  by: "sector" | "surgeon" | "specialty" | "procedure";
  metric: "absenteeism" | "suspension" | "productivity";
  title?: string;
}) {
  const map = new Map<string, Row>();
  for (const r of records) {
    const k =
      by === "sector"
        ? r.sector
        : by === "surgeon"
          ? r.surgeon
          : by === "specialty"
            ? r.category
            : r.procedure;
    if (!k) continue;
    const row = map.get(k) ?? { label: k, planned: 0, performed: 0, missed: 0, cancelled: 0 };
    row.planned += r.planned;
    row.performed += r.performed;
    row.missed += r.missed;
    row.cancelled += r.cancelled;
    map.set(k, row);
  }
  const rows = [...map.values()]
    .filter((r) => r.planned > 0)
    .map((r) => {
      const value =
        metric === "absenteeism"
          ? (r.missed / r.planned) * 100
          : metric === "suspension"
            ? (r.cancelled / r.planned) * 100
            : r.performed;
      return { ...r, value };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const max = Math.max(1, ...rows.map((r) => r.value));

  return (
    <div className="flex h-full flex-col">
      {title && <div className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">{title}</div>}
      <div className="flex flex-1 flex-col justify-around gap-4 min-h-[300px]">
        {rows.map((r, index) => (
          <div key={r.label} className="group flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 truncate max-w-[60%]">
                {metric === "productivity" && index === 0 && <Medal className="h-4 w-4 text-amber-500 shrink-0 drop-shadow-sm" />}
                {metric === "productivity" && index === 1 && <Medal className="h-4 w-4 text-slate-400 shrink-0 drop-shadow-sm" />}
                {metric === "productivity" && index === 2 && <Medal className="h-4 w-4 text-amber-700 shrink-0 drop-shadow-sm" />}
                {metric === "productivity" && index > 2 && <span className="text-[10px] font-bold text-muted-foreground/40 w-4 text-center shrink-0">{index + 1}º</span>}
                <span className="text-sm font-medium text-foreground truncate">{r.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground">
                  {metric === "suspension" && `${r.cancelled} / ${r.planned} (${(r.cancelled / r.planned * 100 || 0).toFixed(1)}%)`}
                  {metric === "absenteeism" && `${r.missed} / ${r.planned} (${(r.missed / r.planned * 100 || 0).toFixed(1)}%)`}
                </span>
                {metric === "productivity" ? (
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-sm ${index === 0 ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : index === 1 ? 'bg-slate-400/10 text-slate-400 border-slate-400/20' : index === 2 ? 'bg-amber-700/10 text-amber-700 border-amber-700/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                    {r.performed} VOL
                  </span>
                ) : (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${rateBadge(r.value)}`}
                  >
                    Tx: {r.value.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/60">
              <div
                className={`h-full rounded-full transition-all duration-500 ${metric === "productivity"
                    ? index === 0 ? "bg-amber-500" : index === 1 ? "bg-slate-400" : index === 2 ? "bg-amber-700" : "bg-primary"
                    : r.value < 5
                      ? "bg-success"
                      : r.value < 10
                        ? "bg-warning"
                        : "bg-destructive"
                  }`}
                style={{ width: `${(r.value / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {!rows.length && <div className="text-sm text-muted-foreground py-4">Nenhum dado disponível.</div>}
      </div>
    </div>
  );
}
