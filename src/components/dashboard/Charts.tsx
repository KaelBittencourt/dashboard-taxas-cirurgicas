import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
  ComposedChart, Label, Legend, Line, LineChart, Pie, PieChart,
  PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart,
  ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from "recharts";
import { Record } from "@/lib/sheet";
import { monthlySeries } from "@/lib/analytics";
import { formatMonthBr } from "@/lib/filters";
import { useMemo } from "react";

/* ── Helper: lê CSS vars computadas em tempo real ── */
function getChartTokens() {
  if (typeof window === "undefined") return fallbackTokens;
  const s = getComputedStyle(document.documentElement);
  const v = (name: string) => {
    const raw = s.getPropertyValue(name).trim();
    return raw ? `hsl(${raw})` : "";
  };
  return {
    primary:     v("--primary"),
    accent:      v("--accent"),
    warning:     v("--warning"),
    destructive: v("--destructive"),
    success:     v("--success"),
    steel:       v("--chart-4"),
    grid:        v("--chart-grid"),
    axisText:    v("--chart-axis-text"),
    cardBg:      v("--chart-card-bg"),
    foreground:  v("--foreground"),
    tooltipBg:   v("--chart-tooltip-bg"),
    tooltipBdr:  v("--chart-tooltip-border"),
    tooltipShadow: `0 8px 24px hsl(${s.getPropertyValue("--chart-tooltip-shadow").trim()})`,
    cursorFill:  `hsl(${s.getPropertyValue("--chart-cursor-fill").trim()})`,
  };
}

const fallbackTokens = {
  primary:     "hsl(195 65% 42%)",
  accent:      "hsl(168 42% 40%)",
  warning:     "hsl(38 72% 50%)",
  destructive: "hsl(0 55% 50%)",
  success:     "hsl(158 45% 42%)",
  steel:       "hsl(220 35% 55%)",
  grid:        "hsl(200 12% 18%)",
  axisText:    "hsl(200 8% 52%)",
  cardBg:      "hsl(205 20% 11%)",
  foreground:  "hsl(200 15% 92%)",
  tooltipBg:   "hsl(205 20% 12%)",
  tooltipBdr:  "hsl(200 12% 20%)",
  tooltipShadow: "0 8px 24px hsl(205 30% 3% / 0.45)",
  cursorFill:  "hsl(195 65% 42% / 0.06)",
};

/** Hook that returns current theme-aware chart tokens.
 *  Re-reads CSS vars on every render (cheap operation). */
function useChartTheme() {
  // We read on every render intentionally — when the .dark class toggles,
  // React re-renders the parent and we pick up the new computed values.
  return useMemo(() => {
    const T = getChartTokens();
    const S = { planned: T.primary, performed: T.accent, missed: T.warning, cancelled: T.destructive } as const;
    const tooltipStyle = {
      contentStyle: { background: T.tooltipBg, border: `1px solid ${T.tooltipBdr}`, borderRadius: 8, fontSize: 12, color: T.foreground, boxShadow: T.tooltipShadow },
      cursor: { fill: T.cursorFill },
    };
    const axis = { stroke: T.axisText, fontSize: 11, tickLine: false };
    return { T, S, tooltipStyle, axis };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeof window !== "undefined" ? document.documentElement.classList.contains("dark") : false]);
}

export const CHART_COLORS_KEYS = ["--primary", "--accent", "--warning", "--chart-4", "--destructive", "--success"] as const;

export function getChartColors(): string[] {
  if (typeof window === "undefined") return [
    "hsl(195 65% 42%)", "hsl(168 42% 40%)", "hsl(38 72% 50%)",
    "hsl(220 35% 55%)", "hsl(0 55% 50%)", "hsl(158 45% 42%)"
  ];
  const s = getComputedStyle(document.documentElement);
  return CHART_COLORS_KEYS.map((k) => {
    const raw = s.getPropertyValue(k).trim();
    return raw ? `hsl(${raw})` : "hsl(0 0% 50%)";
  });
}

export function MonthlyTimeSeries({ records }: { records: Record[] }) {
  const { T, S, tooltipStyle, axis } = useChartTheme();
  const data = monthlySeries(records);
  return (
    <ResponsiveContainer width="100%" height={360}>
      <ComposedChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="gradPlanned" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={S.planned} stopOpacity={0.25} />
            <stop offset="95%" stopColor={S.planned} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradPerformed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={S.performed} stopOpacity={0.35} />
            <stop offset="95%" stopColor={S.performed} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={T.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" {...axis} tickMargin={8} tickFormatter={formatMonthBr} />
        <YAxis {...axis} tickMargin={8} />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: "12px", color: T.foreground }} iconType="circle" />
        <Area type="monotone" dataKey="planned" name="Previstas" stroke={S.planned} strokeWidth={2} fillOpacity={1} fill="url(#gradPlanned)" />
        <Area type="monotone" dataKey="performed" name="Realizadas" stroke={S.performed} strokeWidth={2} fillOpacity={1} fill="url(#gradPerformed)" />
        <Line type="monotone" dataKey="missed" name="Faltantes" stroke={S.missed} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: T.cardBg }} activeDot={{ r: 6 }} />
        <Line type="monotone" dataKey="cancelled" name="Canceladas" stroke={S.cancelled} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: T.cardBg }} activeDot={{ r: 6 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function StackedBars({ records }: { records: Record[] }) {
  const { T, S, tooltipStyle, axis } = useChartTheme();
  const data = monthlySeries(records);
  return (
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid stroke={T.grid} vertical={false} />
        <XAxis dataKey="month" {...axis} tickFormatter={formatMonthBr} />
        <YAxis {...axis} />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} />
        <Legend wrapperStyle={{ fontSize: 11, color: T.foreground }} />
        <Bar dataKey="performed" stackId="a" name="Realizadas" fill={S.performed} />
        <Bar dataKey="missed" stackId="a" name="Faltantes" fill={S.missed} />
        <Bar dataKey="cancelled" stackId="a" name="Canceladas" fill={S.cancelled} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AccumulatedArea({ records }: { records: Record[] }) {
  const { T, tooltipStyle, axis } = useChartTheme();
  const series = monthlySeries(records);
  let acc = 0;
  const data = series.map((s) => ({ month: s.month, acumulado: (acc += s.performed) }));
  return (
    <ResponsiveContainer width="100%" height={360}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="gradAcc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.primary} stopOpacity={0.45} />
            <stop offset="100%" stopColor={T.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={T.grid} vertical={false} />
        <XAxis dataKey="month" {...axis} tickFormatter={formatMonthBr} />
        <YAxis {...axis} />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} />
        <Area type="monotone" dataKey="acumulado" stroke={T.primary} fill="url(#gradAcc)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TrendLine({ records }: { records: Record[] }) {
  const { T, S, tooltipStyle, axis } = useChartTheme();
  const series = monthlySeries(records);
  const data = series.map((s) => ({
    month: s.month,
    absenteismo: s.planned ? (s.missed / s.planned) * 100 : 0,
    suspensao: s.planned ? (s.cancelled / s.planned) * 100 : 0,
    realizacao: s.planned ? (s.performed / s.planned) * 100 : 0,
  }));
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid stroke={T.grid} vertical={false} />
        <XAxis dataKey="month" {...axis} tickFormatter={formatMonthBr} />
        <YAxis {...axis} unit="%" />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} formatter={(v: number) => `${v.toFixed(1)}%`} />
        <Legend wrapperStyle={{ fontSize: 11, color: T.foreground }} />
        <Line dataKey="realizacao" name="Realização" stroke={S.performed} strokeWidth={2} dot={false} />
        <Line dataKey="absenteismo" name="Absenteísmo" stroke={S.missed} strokeWidth={2} dot={false} />
        <Line dataKey="suspensao" name="Suspensão" stroke={S.cancelled} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

const CANCEL_COLORS_STATIC = ["hsl(0 55% 50%)", "hsl(12 50% 48%)", "hsl(22 55% 46%)", "hsl(38 72% 50%)", "hsl(220 35% 55%)", "hsl(280 25% 48%)"];

export function ReasonsPie({ records }: { records: Record[] }) {
  const { T, tooltipStyle } = useChartTheme();
  const map = new Map<string, number>();
  for (const r of records) {
    if (!r.reason) continue;
    r.reason.split(/,\s*/).forEach((reason) => {
      if (!reason) return;
      map.set(reason, (map.get(reason) || 0) + r.cancelled);
    });
  }
  const data = [...map.entries()].filter(([, v]) => v > 0).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  if (!data.length) return <Empty msg="Sem motivos registrados no período." />;
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Tooltip {...tooltipStyle} itemStyle={{ color: T.foreground }} formatter={(v: number) => [`${v} registros`, "Total"]} />
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={70} outerRadius={100} paddingAngle={3} stroke="none">
          {data.map((_, i) => (<Cell key={i} fill={CANCEL_COLORS_STATIC[i % CANCEL_COLORS_STATIC.length]} className="hover:opacity-80 transition-opacity outline-none" />))}
          <Label value={total.toString()} position="center" className="text-4xl font-display font-bold fill-foreground" dy={0} />
        </Pie>
        <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 11, paddingTop: "15px", color: T.foreground }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function RadarSpecialties({ records }: { records: Record[] }) {
  const { T, S, tooltipStyle, axis } = useChartTheme();
  const map = new Map<string, { planned: number; performed: number; missed: number; cancelled: number }>();
  for (const r of records) {
    const s = map.get(r.sector) ?? { planned: 0, performed: 0, missed: 0, cancelled: 0 };
    s.planned += r.planned; s.performed += r.performed; s.missed += r.missed; s.cancelled += r.cancelled;
    map.set(r.sector, s);
  }
  const data = [...map.entries()].map(([sector, v]) => ({
    sector,
    Realização: v.planned ? (v.performed / v.planned) * 100 : 0,
    Absenteísmo: v.planned ? (v.missed / v.planned) * 100 : 0,
    Suspensão: v.planned ? (v.cancelled / v.planned) * 100 : 0,
  }));
  if (!data.length) return <Empty msg="Sem dados." />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data} outerRadius={90}>
        <PolarGrid stroke={T.grid} />
        <PolarAngleAxis dataKey="sector" tick={{ fill: T.axisText, fontSize: 11 }} />
        <PolarRadiusAxis tick={{ fill: T.axisText, fontSize: 10 }} />
        <Radar dataKey="Realização" stroke={S.performed} fill={S.performed} fillOpacity={0.3} />
        <Radar dataKey="Absenteísmo" stroke={S.missed} fill={S.missed} fillOpacity={0.25} />
        <Radar dataKey="Suspensão" stroke={S.cancelled} fill={S.cancelled} fillOpacity={0.25} />
        <Legend wrapperStyle={{ fontSize: 11, color: T.foreground }} />
        <Tooltip {...tooltipStyle} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function ScatterProdVsCancel({ records }: { records: Record[] }) {
  const { T, tooltipStyle, axis } = useChartTheme();
  const map = new Map<string, { performed: number; cancelled: number; planned: number }>();
  for (const r of records) {
    if (!r.surgeon) continue;
    const s = map.get(r.surgeon) ?? { performed: 0, cancelled: 0, planned: 0 };
    s.performed += r.performed; s.cancelled += r.cancelled + r.missed; s.planned += r.planned;
    map.set(r.surgeon, s);
  }
  const data = [...map.entries()].map(([surgeon, v]) => ({ surgeon, x: v.performed, y: v.planned ? (v.cancelled / v.planned) * 100 : 0, z: v.planned }));
  if (!data.length) return <Empty msg="Sem dados." />;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <ScatterChart margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
        <CartesianGrid stroke={T.grid} />
        <XAxis dataKey="x" name="Realizadas" {...axis} />
        <YAxis dataKey="y" name="% Não realizadas" unit="%" {...axis} />
        <ZAxis dataKey="z" range={[40, 240]} />
        <Tooltip {...tooltipStyle}
          content={({ payload }) => {
            const p: any = payload?.[0]?.payload;
            if (!p) return null;
            return (
              <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg text-popover-foreground">
                <div className="font-semibold">{p.surgeon}</div>
                <div>Realizadas: {p.x}</div>
                <div>Não realizadas: {p.y.toFixed(1)}%</div>
              </div>
            );
          }}
        />
        <Scatter data={data} fill={T.primary} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

function Empty({ msg }: { msg: string }) {
  return <div className="flex h-full min-h-[180px] items-center justify-center text-sm text-muted-foreground">{msg}</div>;
}
