import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Ban,
  CalendarClock,
  CheckCircle2,
  Stethoscope,
  TrendingDown,
  TrendingUp,
  User,
  UserX,
  AlertTriangle,
  Layers,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useSheetData } from "@/hooks/useSheetData";
import { applyFilters, emptyFilters, Filters } from "@/lib/filters";
import { computeKpis, rateBadge } from "@/lib/analytics";
import { FiltersBar } from "@/components/dashboard/FiltersBar";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { ChartCard } from "@/components/dashboard/ChartCard";
import {
  AccumulatedArea,
  MonthlyTimeSeries,
  ReasonsPie,
  ScatterProdVsCancel,
  StackedBars,
  TrendLine,
} from "@/components/dashboard/Charts";
import { Ranking } from "@/components/dashboard/Ranking";
import { ThemeToggle } from "@/components/dashboard/ThemeToggle";

export const Route = createFileRoute("/")({
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "Taxas Cirúrgicas - Dashboard" },
      {
        name: "description",
        content:
          "Dashboard analítico cirúrgico premium com indicadores em tempo real de produtividade, absenteísmo e cancelamentos por especialidade.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap",
      },
    ],
  }),
});

function Dashboard() {
  const { data, isLoading, isFetching, refetch, dataUpdatedAt, error } = useSheetData();
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [modal, setModal] = useState<{ title: string; rows: any[] } | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const records = data ?? [];
  const filtered = useMemo(() => applyFilters(records, filters), [records, filters]);
  const kpis = useMemo(() => computeKpis(filtered), [filtered]);

  // previous-period comparison (last vs prev month overall)
  const deltaRealization = useMemo(() => {
    const months = Array.from(new Set(filtered.map((r) => r.monthKey).filter(Boolean))).sort();
    if (months.length < 2) return undefined;
    const calc = (m: string) => {
      const rs = filtered.filter((r) => r.monthKey === m);
      const p = rs.reduce((s, r) => s + r.planned, 0);
      const d = rs.reduce((s, r) => s + r.performed, 0);
      return p ? (d / p) * 100 : 0;
    };
    const a = calc(months[months.length - 1]);
    const b = calc(months[months.length - 2]);
    return b ? a - b : undefined;
  }, [filtered]);

  const sectorAbsKpis = useMemo(() => {
    const bySector = new Map<string, { planned: number; missed: number }>();
    for (const r of filtered) {
      if (!r.sector) continue;
      const s = bySector.get(r.sector) || { planned: 0, missed: 0 };
      s.planned += r.planned;
      s.missed += r.missed;
      bySector.set(r.sector, s);
    }
    return Array.from(bySector.entries())
      .map(([sector, data]) => {
        const rate = data.planned ? (data.missed / data.planned) * 100 : 0;
        return { sector, rate, missed: data.missed, planned: data.planned };
      })
      .sort((a, b) => b.rate - a.rate);
  }, [filtered]);

  return (
    <div className="min-h-screen bg-gradient-radial pb-8 sm:pb-12">
      <div className="mx-auto max-w-[1440px]">
        <header className="px-3 pt-4 sm:px-6 sm:pt-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-end justify-between gap-2"
          >
            <div>
              <div className="text-[10px] sm:text-xs uppercase tracking-widest text-primary">BI Hospitalar</div>
              <h1 className="font-display text-xl sm:text-3xl font-semibold text-foreground">
                Taxas Cirúrgicas
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground">
                Indicador em tempo real • atualização automática.
              </p>
            </div>
            <ThemeToggle />
          </motion.div>
        </header>

        <FiltersBar
          filters={filters}
          setFilters={setFilters}
          records={records}
          onReset={() => setFilters(emptyFilters)}
          onRefresh={() => {
            localStorage.removeItem("sheet-cache-v1");
            window.location.reload();
          }}
          isRefreshing={isFetching}
          lastUpdated={dataUpdatedAt ? new Date(dataUpdatedAt) : null}
        />

        {error && (
          <div className="mx-2 sm:mx-6 mt-2 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs sm:text-sm text-destructive">
            <AlertTriangle className="h-4 w-4 shrink-0" /> Falha ao buscar dados. Exibindo cache local quando disponível.
          </div>
        )}

        <div ref={exportRef} className="space-y-3 sm:space-y-4 px-2 pt-3 sm:px-3 md:px-6 sm:pt-4">
          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <>
              {/* KPIs */}
              <section className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 xl:grid-cols-4">
                <KpiCard label="Cirurgias previstas" value={kpis.planned} icon={CalendarClock} accent="primary" delay={0.0} />
                <KpiCard label="Realizadas" value={kpis.performed} icon={CheckCircle2} accent="success" delta={deltaRealization} delay={0.05} />
                <KpiCard label="Faltantes" value={kpis.missed} icon={UserX} accent="warning" delay={0.1} />
                <KpiCard label="Canceladas" value={kpis.cancelled} icon={Ban} accent="destructive" delay={0.15} />
                <KpiCard label="Tx. Realização" value={`${kpis.realizationRate.toFixed(1)}%`} icon={TrendingUp} accent="success" delay={0.2} />
                <KpiCard label="Tx. Suspensão" value={`${kpis.suspensionRate.toFixed(1)}%`} icon={TrendingDown} accent="destructive" delay={0.25} />
                <KpiCard label="Absenteísmo geral" value={`${kpis.absenteeismRate.toFixed(1)}%`} icon={Activity} accent="warning" delay={0.3} />
                <KpiCard label="Média por mês" value={Math.round(kpis.avgPerMonth)} icon={Layers} accent="primary" hint={`${kpis.months} meses`} delay={0.35} />
              </section>

              {/* KPIs Absenteísmo por Setor */}
              <div className="mt-4 sm:mt-8 mb-2 sm:mb-4">
                <h3 className="text-xs sm:text-sm font-semibold tracking-wider text-muted-foreground uppercase">
                  Taxa de Absenteísmo por Setor
                </h3>
              </div>
              <section className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 xl:grid-cols-6">
                {sectorAbsKpis.map((s, i) => {
                  let accent: "success" | "warning" | "destructive" = "success";
                  if (s.rate >= 10) accent = "destructive";
                  else if (s.rate >= 5) accent = "warning";
                  return (
                    <KpiCard
                      key={s.sector}
                      label={s.sector}
                      value={`${s.rate.toFixed(1)}%`}
                      hint={`${s.missed} faltas`}
                      accent={accent}
                      delay={Math.min(i * 0.05, 0.5)}
                    />
                  );
                })}
              </section>

              {/* Time series */}
              <section className="grid gap-3 sm:gap-4">
                <ChartCard title="Evolução do Volume Cirúrgico" subtitle="Previstas vs. realizadas, faltantes e canceladas">
                  <MonthlyTimeSeries records={filtered} />
                </ChartCard>
              </section>

              {/* Absenteísmo block */}
              <section className="grid gap-3 sm:gap-4 md:grid-cols-2">
                <ChartCard
                  title="Taxa de Faltas por Unidade"
                  subtitle="Verde <5% • Amarelo 5-10% • Vermelho >10%"
                >
                  <Ranking records={filtered} by="sector" metric="absenteeism" />
                </ChartCard>
                <ChartCard
                  title="Taxa de Absenteísmo Total"
                  subtitle="Visão consolidada do absenteísmo"
                >
                  <AbsenteeismHero records={filtered} />
                </ChartCard>
              </section>



              {/* Cancellations */}
              <section className="grid gap-3 sm:gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-3 sm:gap-4">
                  <ChartCard title="Principais Causadores de Suspensão" subtitle="Distribuição" className="flex-1">
                    <ReasonsPie records={filtered} />
                  </ChartCard>
                  <ChartCard title="Impacto de Suspensões por Especialidade" className="flex-1">
                    <Ranking records={filtered} by="specialty" metric="suspension" />
                  </ChartCard>
                </div>
                <ChartCard title="Taxa de Suspensão da Equipe Médica" className="h-full">
                  <Ranking records={filtered} by="surgeon" metric="suspension" />
                </ChartCard>
              </section>

              {/* Accumulated */}
              <section className="grid gap-3 sm:gap-4">
                <ChartCard title="Curva de Crescimento da Produção" subtitle="Visão progressiva ao longo dos meses">
                  <AccumulatedArea records={filtered} />
                </ChartCard>
              </section>

              {/* Composição */}
              <section className="grid gap-3 sm:gap-4">
                <ChartCard title="Composição do Status Cirúrgico por Mês" subtitle="Realizadas, faltantes e canceladas">
                  <StackedBars records={filtered} />
                </ChartCard>
                <ChartCard title="Dispersão: Produtividade vs. Perdas" subtitle="Cada bolha = um cirurgião">
                  <ScatterProdVsCancel records={filtered} />
                </ChartCard>
              </section>

              {/* Specialty deep dives */}
              <section className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
                <SpecialtyCard
                  title="Oftalmologia"
                  accent="text-chart-1"
                  records={filtered.filter((r) => r.category === "OFTALMO")}
                  extra
                />
                <SpecialtyCard
                  title="Vascular"
                  accent="text-chart-2"
                  records={filtered.filter((r) => r.category === "VASCULAR")}
                />
                <SpecialtyCard
                  title="Cirurgia Geral"
                  accent="text-chart-3"
                  records={filtered.filter((r) => r.category === "CIRURGIA GERAL")}
                />
              </section>

              <section className="grid gap-3 sm:gap-4 md:grid-cols-2">
                <ChartCard title="Ranking de Produtividade Cirúrgica" subtitle="Por número de cirurgias realizadas">
                  <Ranking records={filtered} by="surgeon" metric="productivity" />
                </ChartCard>
                <ChartCard title="Ranking Geral de Procedimentos Operatórios" subtitle="Top intervenções por volume executado">
                  <Ranking records={filtered} by="procedure" metric="productivity" />
                </ChartCard>
              </section>

              <DetailTable records={filtered} onRowClick={(rows, title) => setModal({ rows, title })} />
            </>
          )}
        </div>

        <AnimatePresence>
          {modal && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-background/80 p-0 sm:p-4 backdrop-blur"
              onClick={() => setModal(null)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="card-surface max-h-[85vh] sm:max-h-[80vh] w-full max-w-3xl overflow-auto p-3 sm:p-4 rounded-t-2xl sm:rounded-xl"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-lg">{modal.title}</h3>
                  <button onClick={() => setModal(null)} className="text-sm text-muted-foreground hover:text-foreground">Fechar</button>
                </div>
                <div className="space-y-4">
                  {modal.rows.map((r, i) => (
                    <div key={r.id || i} className="rounded-xl border border-border/50 bg-secondary/10 p-5 shadow-sm">
                      <div className="mb-4 flex items-center justify-between border-b border-border/40 pb-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                          <Layers className="h-3.5 w-3.5" />
                          {r.category === 'OFTALMO' ? 'Oftalmologia' : r.category === 'CIRURGIA GERAL' ? 'Cirurgia Geral' : 'Vascular'}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <CalendarClock className="h-4 w-4" />
                          {r.date ? new Date(r.date).toLocaleDateString("pt-BR") : "—"}
                        </span>
                      </div>

                      <div className="mb-6 grid gap-4 md:grid-cols-2">
                        <div className="flex items-start gap-3">
                          <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                            <Activity className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs uppercase tracking-wider text-muted-foreground">Procedimento</div>
                            <div className="text-base font-medium text-foreground">{r.procedure || "Não informado"}</div>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Stethoscope className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs uppercase tracking-wider text-muted-foreground">Cirurgião</div>
                            <div className="text-base font-medium text-foreground">{r.surgeon || "Não informado"}</div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-lg border border-border/40 bg-background/50 p-2 text-center">
                          <div className="text-[10px] uppercase text-muted-foreground">Previstas</div>
                          <div className="font-display text-lg font-semibold">{r.planned}</div>
                        </div>
                        <div className="rounded-lg border border-success/20 bg-success/5 p-2 text-center text-success">
                          <div className="text-[10px] uppercase opacity-80">Realizadas</div>
                          <div className="font-display text-lg font-semibold">{r.performed}</div>
                        </div>
                        <div className="rounded-lg border border-warning/20 bg-warning/5 p-2 text-center text-warning">
                          <div className="text-[10px] uppercase opacity-80">Faltantes</div>
                          <div className="font-display text-lg font-semibold">{r.missed}</div>
                        </div>
                        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-2 text-center text-destructive">
                          <div className="text-[10px] uppercase opacity-80">Canceladas</div>
                          <div className="font-display text-lg font-semibold">{r.cancelled}</div>
                        </div>
                      </div>

                      {r.reason && r.reason !== "—" && (
                        <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <div>
                            <span className="mb-0.5 block text-[10px] uppercase tracking-wider opacity-80 font-semibold">Motivo do Cancelamento</span>
                            {r.reason}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}



function AbsenteeismHero({ records }: { records: import("@/lib/sheet").Record[] }) {
  const k = computeKpis(records);
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className={`font-display text-5xl font-semibold ${k.absenteeismRate < 5 ? "text-success" : k.absenteeismRate < 10 ? "text-warning" : "text-destructive"}`}>
        {k.absenteeismRate.toFixed(1)}%
      </div>
      <div className="mt-1 text-xs text-muted-foreground">Absenteísmo geral</div>
      <div className={`mt-3 rounded-full border px-3 py-1 text-xs ${rateBadge(k.absenteeismRate)}`}>
        {k.missed} faltas / {k.planned} previstas
      </div>
    </div>
  );
}

function SpecialtyCard({ title, accent, records, extra }: { title: string; accent: string; records: import("@/lib/sheet").Record[]; extra?: boolean }) {
  const k = computeKpis(records);
  const enc = records.reduce((s, r) => s + r.encaixe, 0);
  const reint = records.reduce((s, r) => s + r.reintervention, 0);
  const exc = records.reduce((s, r) => s + r.excess, 0);
  return (
    <ChartCard title={title} subtitle={`${records.length} registros`}>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Stat label="Previstas" value={k.planned} />
        <Stat label="Realizadas" value={k.performed} accent="text-success" />
        <Stat label="Faltantes" value={k.missed} accent="text-warning" />
        <Stat label="Excedentes" value={exc} accent="text-accent" />
        <Stat label="Tx. Realização" value={`${k.realizationRate.toFixed(1)}%`} accent={accent} />
        <Stat label="Tx. Absenteísmo" value={`${k.absenteeismRate.toFixed(1)}%`} accent={k.absenteeismRate < 5 ? "text-success" : k.absenteeismRate < 10 ? "text-warning" : "text-destructive"} />
        {extra && <Stat label="Encaixes" value={enc} accent="text-accent" />}
        {extra && <Stat label="Reintervenção" value={reint} accent="text-destructive" />}
      </div>
    </ChartCard>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="rounded-md border border-border/60 bg-card/50 p-2">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-0.5 font-display text-lg font-semibold ${accent ?? "text-foreground"}`}>{value}</div>
    </div>
  );
}



const PAGE_SIZE = 20;

function DetailTable({ records, onRowClick }: { records: import("@/lib/sheet").Record[]; onRowClick: (rows: any[], title: string) => void }) {
  const [page, setPage] = useState(0);
  const sorted = useMemo(() => [...records].sort((a, b) => {
    const aTime = a.date?.getTime() ?? -Infinity;
    const bTime = b.date?.getTime() ?? -Infinity;
    return bTime - aTime;
  }), [records]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visible = sorted.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  // Reset page when records change
  useMemo(() => setPage(0), [records.length]);

  const totalPlanned = sorted.reduce((s, r) => s + r.planned, 0);
  const totalPerformed = sorted.reduce((s, r) => s + r.performed, 0);
  const totalMissed = sorted.reduce((s, r) => s + r.missed, 0);
  const totalCancelled = sorted.reduce((s, r) => s + r.cancelled, 0);

  const specialtyColor = (cat: string) => {
    switch (cat) {
      case "OFTALMO": return "bg-chart-1/15 text-chart-1 border-chart-1/25";
      case "VASCULAR": return "bg-chart-2/15 text-chart-2 border-chart-2/25";
      case "CIRURGIA GERAL": return "bg-chart-3/15 text-chart-3 border-chart-3/25";
      default: return "bg-chart-4/15 text-chart-4 border-chart-4/25";
    }
  };

  const specialtyLabel = (cat: string) => {
    switch (cat) {
      case "OFTALMO": return "Oftalmo";
      case "VASCULAR": return "Vascular";
      case "CIRURGIA GERAL": return "Cir. Geral";
      default: return cat;
    }
  };

  // Build page numbers to display (max 5 visible)
  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    let start = Math.max(0, safePage - 2);
    let end = Math.min(totalPages - 1, start + 4);
    start = Math.max(0, end - 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const globalStart = safePage * PAGE_SIZE;

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card-surface flex flex-col overflow-hidden"
    >
      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Stethoscope className="h-[18px] w-[18px]" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-foreground">
              Log de Registros Operatórios
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {records.length} registros no filtro atual
            </p>
          </div>
        </div>

        {/* Mini summary pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-secondary/40 px-2.5 py-1 text-[11px] font-medium text-foreground">
            <CalendarClock className="h-3 w-3 text-muted-foreground" />
            {totalPlanned}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-success/20 bg-success/8 px-2.5 py-1 text-[11px] font-medium text-success">
            <CheckCircle2 className="h-3 w-3" />
            {totalPerformed}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-warning/20 bg-warning/8 px-2.5 py-1 text-[11px] font-medium text-warning">
            <UserX className="h-3 w-3" />
            {totalMissed}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-destructive/20 bg-destructive/8 px-2.5 py-1 text-[11px] font-medium text-destructive">
            <Ban className="h-3 w-3" />
            {totalCancelled}
          </span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-xs">
          <thead className="sticky top-0 z-10 bg-secondary/80 backdrop-blur-sm text-left">
            <tr className="border-b border-border/60">
              <th className="py-2.5 pl-5 pr-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">#</th>
              <th className="py-2.5 pr-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Data</th>
              <th className="py-2.5 pr-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Especialidade</th>
              <th className="py-2.5 pr-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Procedimento</th>
              <th className="py-2.5 pr-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Cirurgião</th>
              <th className="py-2.5 pr-3 text-right text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Prev</th>
              <th className="py-2.5 pr-3 text-right text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Real</th>
              <th className="py-2.5 pr-3 text-right text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Falt</th>
              <th className="py-2.5 pr-3 text-right text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Canc</th>
              <th className="py-2.5 pr-5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Motivo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {visible.map((r, idx) => (
              <tr
                key={r.id}
                onClick={() => onRowClick([r], `${r.category} • ${r.surgeon}`)}
                className="group cursor-pointer transition-colors duration-150 hover:bg-primary/5"
              >
                <td className="py-2.5 pl-5 pr-3 text-muted-foreground/50 font-mono text-[10px]">
                  {String(globalStart + idx + 1).padStart(2, "0")}
                </td>
                <td className="py-2.5 pr-3 text-muted-foreground whitespace-nowrap">
                  {r.date?.toLocaleDateString("pt-BR") ?? "—"}
                </td>
                <td className="py-2.5 pr-3">
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${specialtyColor(r.category)}`}>
                    {specialtyLabel(r.category)}
                  </span>
                </td>
                <td className="py-2.5 pr-3 max-w-[200px] truncate text-foreground/90 group-hover:text-foreground transition-colors">
                  {r.procedure || "—"}
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap text-foreground/80 group-hover:text-foreground transition-colors">
                  <span className="flex items-center gap-1.5">
                    <User className="h-3 w-3 text-muted-foreground/50" />
                    {r.surgeon || "—"}
                  </span>
                </td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{r.planned}</td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                  <span className={r.performed > 0 ? "text-success" : "text-muted-foreground/50"}>{r.performed}</span>
                </td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                  <span className={r.missed > 0 ? "text-warning" : "text-muted-foreground/50"}>{r.missed}</span>
                </td>
                <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                  <span className={r.cancelled > 0 ? "text-destructive" : "text-muted-foreground/50"}>{r.cancelled}</span>
                </td>
                <td className="py-2.5 pr-5 max-w-[180px]">
                  {r.reason && r.reason !== "—" ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-destructive/15 bg-destructive/8 px-2 py-0.5 text-[10px] text-destructive/90">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      <span className="truncate max-w-[140px]">{r.reason}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground/30">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Footer with Pagination ── */}
      <div className="flex items-center justify-between border-t border-border/60 px-5 py-3">
        <span className="text-[11px] text-muted-foreground">
          {globalStart + 1}–{Math.min(globalStart + PAGE_SIZE, sorted.length)} de {sorted.length}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {pageNumbers.map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`flex h-7 min-w-[28px] items-center justify-center rounded-md border text-[11px] font-medium transition-colors ${
                p === safePage
                  ? "border-primary/40 bg-primary/15 text-primary"
                  : "border-border/60 text-muted-foreground hover:bg-primary/10 hover:text-primary"
              }`}
            >
              {p + 1}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={safePage >= totalPages - 1}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="skeleton col-span-2 h-72" />
        <div className="skeleton h-72" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="skeleton h-60" />
        <div className="skeleton h-60" />
      </div>
    </div>
  );
}
