import { Fragment } from "react";
import { Record } from "@/lib/sheet";
import { motion } from "framer-motion";

// Heatmap day-of-week x month: counts of missed (absenteeism) or cancellations
export function Heatmap({
  records,
  metric = "missed",
  title,
}: {
  records: Record[];
  metric?: "missed" | "cancelled";
  title?: string;
}) {
  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const months = Array.from(new Set(records.map((r) => r.monthKey).filter(Boolean))).sort();
  const matrix: number[][] = dayNames.map(() => months.map(() => 0));
  for (const r of records) {
    if (!r.date || !r.monthKey) continue;
    const d = r.date.getDay();
    const mi = months.indexOf(r.monthKey);
    if (mi < 0) continue;
    matrix[d][mi] += r[metric];
  }
  const max = Math.max(1, ...matrix.flat());
  return (
    <div className="space-y-2">
      {title && <div className="text-xs text-muted-foreground">{title}</div>}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid" style={{ gridTemplateColumns: `60px repeat(${months.length}, 1fr)` }}>
            <div />
            {months.map((m) => (
              <div key={m} className="px-1 pb-1 text-center text-[10px] text-muted-foreground">{m.slice(5)}</div>
            ))}
            {dayNames.map((day, di) => (
              <Fragment key={day}>
                <div className="pr-2 text-right text-[11px] text-muted-foreground">{day}</div>
                {months.map((m, mi) => {
                  const v = matrix[di][mi];
                  const alpha = v ? 0.15 + (v / max) * 0.85 : 0.04;
                  return (
                    <motion.div
                      key={`${di}-${mi}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: (di + mi) * 0.005 }}
                      title={`${day} ${m}: ${v}`}
                      className="m-[2px] h-7 rounded-sm border border-border/50"
                      style={{ background: `hsl(var(--warning) / ${alpha})` }}
                    />
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
