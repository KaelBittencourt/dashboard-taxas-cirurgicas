import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Label,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { Record } from "@/lib/sheet";
import { monthlySeries } from "@/lib/analytics";
import { formatMonthBr } from "@/lib/filters";

export const CHART_COLORS = [
  "hsl(210 100% 56%)",
  "hsl(172 66% 50%)",
  "hsl(28 100% 55%)",
  "hsl(265 85% 65%)",
  "hsl(350 80% 60%)",
  "hsl(142 70% 50%)",
];

const tooltipStyle = {
  contentStyle: {
    background: "hsl(220 18% 14%)",
    border: "1px solid hsl(220 15% 22%)",
    borderRadius: 8,
    fontSize: 12,
    color: "hsl(213 31% 91%)",
  },
  cursor: { fill: "hsl(210 100% 56% / 0.06)" },
};

const axis = {
  stroke: "hsl(217 10% 64%)",
  fontSize: 11,
  tickLine: false,
};

export function MonthlyTimeSeries({ records }: { records: Record[] }) {
  const data = monthlySeries(records);
  return (
    <ResponsiveContainer width="100%" height={360}>
      <ComposedChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="gradPlanned" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(210 100% 56%)" stopOpacity={0.25} />
            <stop offset="95%" stopColor="hsl(210 100% 56%)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradPerformed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(172 66% 50%)" stopOpacity={0.4} />
            <stop offset="95%" stopColor="hsl(172 66% 50%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="hsl(220 15% 18%)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" {...axis} tickMargin={8} tickFormatter={formatMonthBr} />
        <YAxis {...axis} tickMargin={8} />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: "12px", color: "hsl(213 31% 91%)" }} iconType="circle" />
        <Area type="monotone" dataKey="planned" name="Previstas" stroke="hsl(210 100% 56%)" strokeWidth={2} fillOpacity={1} fill="url(#gradPlanned)" />
        <Area type="monotone" dataKey="performed" name="Realizadas" stroke="hsl(172 66% 50%)" strokeWidth={2} fillOpacity={1} fill="url(#gradPerformed)" />
        <Line type="monotone" dataKey="missed" name="Faltantes" stroke="hsl(28 100% 55%)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: "hsl(220 18% 12%)" }} activeDot={{ r: 6 }} />
        <Line type="monotone" dataKey="cancelled" name="Canceladas" stroke="hsl(0 72% 51%)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: "hsl(220 18% 12%)" }} activeDot={{ r: 6 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function StackedBars({ records }: { records: Record[] }) {
  const data = monthlySeries(records);
  return (
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid stroke="hsl(220 15% 18%)" vertical={false} />
        <XAxis dataKey="month" {...axis} tickFormatter={formatMonthBr} />
        <YAxis {...axis} />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} />
        <Legend wrapperStyle={{ fontSize: 11, color: "hsl(217 10% 64%)" }} />
        <Bar dataKey="performed" stackId="a" name="Realizadas" fill="hsl(172 66% 50%)" />
        <Bar dataKey="missed" stackId="a" name="Faltantes" fill="hsl(28 100% 55%)" />
        <Bar dataKey="cancelled" stackId="a" name="Canceladas" fill="hsl(0 72% 51%)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AccumulatedArea({ records }: { records: Record[] }) {
  const series = monthlySeries(records);
  let acc = 0;
  const data = series.map((s) => ({ month: s.month, acumulado: (acc += s.performed) }));
  return (
    <ResponsiveContainer width="100%" height={360}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="gradAcc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(210 100% 56%)" stopOpacity={0.6} />
            <stop offset="100%" stopColor="hsl(210 100% 56%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="hsl(220 15% 18%)" vertical={false} />
        <XAxis dataKey="month" {...axis} tickFormatter={formatMonthBr} />
        <YAxis {...axis} />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} />
        <Area type="monotone" dataKey="acumulado" stroke="hsl(210 100% 56%)" fill="url(#gradAcc)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TrendLine({ records }: { records: Record[] }) {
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
        <CartesianGrid stroke="hsl(220 15% 18%)" vertical={false} />
        <XAxis dataKey="month" {...axis} tickFormatter={formatMonthBr} />
        <YAxis {...axis} unit="%" />
        <Tooltip {...tooltipStyle} labelFormatter={formatMonthBr} formatter={(v: number) => `${v.toFixed(1)}%`} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Line dataKey="realizacao" name="Realização" stroke="hsl(172 66% 50%)" strokeWidth={2} dot={false} />
        <Line dataKey="absenteismo" name="Absenteísmo" stroke="hsl(28 100% 55%)" strokeWidth={2} dot={false} />
        <Line dataKey="suspensao" name="Suspensão" stroke="hsl(0 72% 51%)" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

const CANCEL_COLORS = [
  "hsl(0, 84%, 60%)",
  "hsl(10, 80%, 55%)",
  "hsl(20, 85%, 50%)",
  "hsl(35, 90%, 45%)",
  "hsl(350, 75%, 45%)",
  "hsl(340, 70%, 40%)"
];

export function ReasonsPie({ records }: { records: Record[] }) {
  const map = new Map<string, number>();
  for (const r of records) {
    if (!r.reason) continue;
    // split combined reasons
    r.reason.split(/,\s*/).forEach((reason) => {
      if (!reason) return;
      map.set(reason, (map.get(reason) || 0) + r.cancelled);
    });
  }
  const data = [...map.entries()]
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  if (!data.length)
    return <Empty msg="Sem motivos registrados no período." />;

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Tooltip {...tooltipStyle} formatter={(v: number) => [`${v} registros`, "Total"]} />
        <Pie 
          data={data} 
          dataKey="value" 
          nameKey="name" 
          cx="50%" 
          cy="45%" 
          innerRadius={70} 
          outerRadius={100} 
          paddingAngle={3}
          stroke="none"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={CANCEL_COLORS[i % CANCEL_COLORS.length]} className="hover:opacity-80 transition-opacity outline-none" />
          ))}
          <Label 
            value={total.toString()} 
            position="center" 
            className="text-4xl font-display font-bold fill-foreground"
            dy={0}
          />
        </Pie>
        <Legend 
          layout="horizontal" 
          verticalAlign="bottom" 
          align="center"
          wrapperStyle={{ fontSize: 11, paddingTop: "15px" }} 
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function RadarSpecialties({ records }: { records: Record[] }) {
  const map = new Map<string, { planned: number; performed: number; missed: number; cancelled: number }>();
  for (const r of records) {
    const s = map.get(r.sector) ?? { planned: 0, performed: 0, missed: 0, cancelled: 0 };
    s.planned += r.planned;
    s.performed += r.performed;
    s.missed += r.missed;
    s.cancelled += r.cancelled;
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
        <PolarGrid stroke="hsl(220 15% 22%)" />
        <PolarAngleAxis dataKey="sector" tick={{ fill: "hsl(217 10% 64%)", fontSize: 11 }} />
        <PolarRadiusAxis tick={{ fill: "hsl(217 10% 64%)", fontSize: 10 }} />
        <Radar dataKey="Realização" stroke="hsl(172 66% 50%)" fill="hsl(172 66% 50%)" fillOpacity={0.3} />
        <Radar dataKey="Absenteísmo" stroke="hsl(28 100% 55%)" fill="hsl(28 100% 55%)" fillOpacity={0.25} />
        <Radar dataKey="Suspensão" stroke="hsl(0 72% 51%)" fill="hsl(0 72% 51%)" fillOpacity={0.25} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Tooltip {...tooltipStyle} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function ScatterProdVsCancel({ records }: { records: Record[] }) {
  const map = new Map<string, { performed: number; cancelled: number; planned: number }>();
  for (const r of records) {
    if (!r.surgeon) continue;
    const s = map.get(r.surgeon) ?? { performed: 0, cancelled: 0, planned: 0 };
    s.performed += r.performed;
    s.cancelled += r.cancelled + r.missed;
    s.planned += r.planned;
    map.set(r.surgeon, s);
  }
  const data = [...map.entries()].map(([surgeon, v]) => ({
    surgeon,
    x: v.performed,
    y: v.planned ? (v.cancelled / v.planned) * 100 : 0,
    z: v.planned,
  }));
  if (!data.length) return <Empty msg="Sem dados." />;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <ScatterChart margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
        <CartesianGrid stroke="hsl(220 15% 18%)" />
        <XAxis dataKey="x" name="Realizadas" {...axis} />
        <YAxis dataKey="y" name="% Não realizadas" unit="%" {...axis} />
        <ZAxis dataKey="z" range={[40, 240]} />
        <Tooltip
          {...tooltipStyle}
          formatter={(v: number, name: string) => (name === "% Não realizadas" ? `${v.toFixed(1)}%` : v)}
          labelFormatter={() => ""}
          content={({ payload }) => {
            const p: any = payload?.[0]?.payload;
            if (!p) return null;
            return (
              <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs">
                <div className="font-semibold">{p.surgeon}</div>
                <div>Realizadas: {p.x}</div>
                <div>Não realizadas: {p.y.toFixed(1)}%</div>
              </div>
            );
          }}
        />
        <Scatter data={data} fill="hsl(210 100% 56%)" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

function Empty({ msg }: { msg: string }) {
  return (
    <div className="flex h-full min-h-[180px] items-center justify-center text-sm text-muted-foreground">
      {msg}
    </div>
  );
}
