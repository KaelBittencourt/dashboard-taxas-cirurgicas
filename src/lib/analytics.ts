import { Record } from "./sheet";
import { formatMonthBr } from "./filters";

export interface Kpis {
  planned: number;
  performed: number;
  missed: number;
  cancelled: number;
  realizationRate: number;
  suspensionRate: number;
  absenteeismRate: number;
  topSpecialty: string;
  topSurgeon: string;
  avgPerMonth: number;
  months: number;
}

export function computeKpis(records: Record[]): Kpis {
  const planned = records.reduce((s, r) => s + r.planned, 0);
  const performed = records.reduce((s, r) => s + r.performed, 0);
  const missed = records.reduce((s, r) => s + r.missed, 0);
  const cancelled = records.reduce((s, r) => s + r.cancelled, 0);
  const realizationRate = planned ? (performed / planned) * 100 : 0;
  const suspensionRate = planned ? (cancelled / planned) * 100 : 0;
  const absenteeismRate = planned ? (missed / planned) * 100 : 0;

  const bySpec = new Map<string, number>();
  const bySurg = new Map<string, number>();
  const byMonth = new Set<string>();
  for (const r of records) {
    bySpec.set(r.sector, (bySpec.get(r.sector) || 0) + r.performed);
    if (r.surgeon) bySurg.set(r.surgeon, (bySurg.get(r.surgeon) || 0) + r.performed);
    if (r.monthKey) byMonth.add(r.monthKey);
  }
  const topSpecialty =
    [...bySpec.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const topSurgeon = [...bySurg.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const months = byMonth.size || 1;
  return {
    planned,
    performed,
    missed,
    cancelled,
    realizationRate,
    suspensionRate,
    absenteeismRate,
    topSpecialty,
    topSurgeon,
    avgPerMonth: performed / months,
    months,
  };
}

export interface MonthlyPoint {
  month: string;
  planned: number;
  performed: number;
  missed: number;
  cancelled: number;
  excess: number;
}

export function monthlySeries(records: Record[]): MonthlyPoint[] {
  const map = new Map<string, MonthlyPoint>();
  for (const r of records) {
    if (!r.monthKey) continue;
    const m = map.get(r.monthKey) ?? {
      month: r.monthKey,
      planned: 0,
      performed: 0,
      missed: 0,
      cancelled: 0,
      excess: 0,
    };
    m.planned += r.planned;
    m.performed += r.performed;
    m.missed += r.missed;
    m.cancelled += r.cancelled;
    m.excess += r.excess;
    map.set(r.monthKey, m);
  }
  return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export function groupBy<T>(arr: Record[], key: (r: Record) => string) {
  const map = new Map<string, Record[]>();
  for (const r of arr) {
    const k = key(r);
    if (!k) continue;
    const list = map.get(k) ?? [];
    list.push(r);
    map.set(k, list);
  }
  return map;
}

export function rateColor(pct: number) {
  if (pct < 5) return "text-success";
  if (pct < 10) return "text-warning";
  return "text-destructive";
}
export function rateBadge(pct: number) {
  if (pct < 5) return "bg-success/15 text-success border-success/30";
  if (pct < 10) return "bg-warning/15 text-warning border-warning/30";
  return "bg-destructive/15 text-destructive border-destructive/30";
}

export function generateInsights(records: Record[]): string[] {
  if (!records.length) return [];
  const out: string[] = [];
  const months = monthlySeries(records);
  if (months.length >= 2) {
    const last = months[months.length - 1];
    const prev = months[months.length - 2];
    const lastAbs = last.planned ? (last.missed / last.planned) * 100 : 0;
    const prevAbs = prev.planned ? (prev.missed / prev.planned) * 100 : 0;
    if (prevAbs > 0) {
      const delta = ((lastAbs - prevAbs) / prevAbs) * 100;
      if (Math.abs(delta) > 5) {
        out.push(
          `Absenteísmo geral ${delta > 0 ? "aumentou" : "reduziu"} ${Math.abs(delta).toFixed(1)}% em ${formatMonthBr(last.month)} vs ${formatMonthBr(prev.month)}.`
        );
      }
    }
    const dr = prev.performed ? ((last.performed - prev.performed) / prev.performed) * 100 : 0;
    if (Math.abs(dr) > 8)
      out.push(
        `Volume cirúrgico ${dr > 0 ? "cresceu" : "caiu"} ${Math.abs(dr).toFixed(1)}% no último mês.`
      );
  }
  // top cancellation specialty
  const bySpec = new Map<string, { p: number; c: number; m: number }>();
  for (const r of records) {
    const s = bySpec.get(r.sector) ?? { p: 0, c: 0, m: 0 };
    s.p += r.planned;
    s.c += r.cancelled;
    s.m += r.missed;
    bySpec.set(r.sector, s);
  }
  const cancRanked = [...bySpec.entries()]
    .filter(([, v]) => v.p > 0)
    .map(([k, v]) => [k, (v.c / v.p) * 100] as const)
    .sort((a, b) => b[1] - a[1]);
  if (cancRanked.length && cancRanked[0][1] > 0)
    out.push(
      `${cancRanked[0][0]} possui a maior taxa de cancelamento (${cancRanked[0][1].toFixed(1)}%).`
    );
  const absRanked = [...bySpec.entries()]
    .filter(([, v]) => v.p > 0)
    .map(([k, v]) => [k, (v.m / v.p) * 100] as const)
    .sort((a, b) => b[1] - a[1]);
  if (absRanked.length && absRanked[0][1] > 0)
    out.push(
      `Setor com maior absenteísmo: ${absRanked[0][0]} (${absRanked[0][1].toFixed(1)}%).`
    );

  const bySurg = new Map<string, number>();
  for (const r of records) if (r.surgeon) bySurg.set(r.surgeon, (bySurg.get(r.surgeon) || 0) + r.performed);
  const topSurg = [...bySurg.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topSurg) out.push(`${topSurg[0]} realizou o maior volume no período (${topSurg[1]} cirurgias).`);

  // anomaly: month >2σ from mean missed
  if (months.length >= 4) {
    const vals = months.map((m) => (m.planned ? (m.missed / m.planned) * 100 : 0));
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
    vals.forEach((v, i) => {
      if (sd > 0 && Math.abs(v - mean) > 2 * sd)
        out.push(`Anomalia detectada em ${formatMonthBr(months[i].month)}: absenteísmo de ${v.toFixed(1)}% destoa do padrão (média ${mean.toFixed(1)}%).`);
    });
  }
  return out.slice(0, 6);
}
