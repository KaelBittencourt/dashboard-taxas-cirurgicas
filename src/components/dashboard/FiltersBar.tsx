import { Filters, uniqueSorted, formatMonthBr } from "@/lib/filters";
import { Record } from "@/lib/sheet";
import { RotateCw, X, Filter, ChevronDown, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  filters: Filters;
  setFilters: (f: Filters) => void;
  records: Record[];
  onReset: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  lastUpdated: Date | null;
}

const selectCls =
  "h-10 w-full appearance-none bg-secondary/30 border border-border/40 px-4 pr-10 text-[13px] font-medium text-foreground/90 outline-none transition-all duration-300 hover:bg-secondary/60 hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer rounded-xl shadow-sm";

const dateCls =
  "h-10 bg-transparent px-2 text-[13px] font-medium text-foreground/90 outline-none w-full cursor-pointer";

export function FiltersBar({
  filters,
  setFilters,
  records,
  onReset,
  onRefresh,
  isRefreshing,
  lastUpdated,
}: Props) {
  const specialties = uniqueSorted(records.map((r) => r.category));
  const sectors = uniqueSorted(records.map((r) => r.sector));
  const surgeons = uniqueSorted(records.map((r) => r.surgeon));
  const procedures = uniqueSorted(records.map((r) => r.procedure));
  const reasons = uniqueSorted(records.map((r) => r.reason));
  const months = uniqueSorted(records.map((r) => r.monthKey));

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) =>
    setFilters({ ...filters, [k]: v });

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="sticky top-4 z-30 mx-3 mt-4 md:mx-6"
    >
      <div className="flex flex-col gap-5 rounded-2xl border border-white/5 bg-card/60 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-2xl transition-all">
        
        {/* Top Row: Title and Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground/80">
            <Filter className="h-4 w-4" />
            Parâmetros de Análise
          </div>

          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="hidden md:inline-flex text-[10px] text-muted-foreground/60 mr-2 font-medium">
                Última sincronização: {lastUpdated.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
            <button
              onClick={onReset}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-border/40 bg-secondary/40 px-4 text-xs font-semibold text-foreground/80 shadow-sm transition-all duration-300 hover:border-border hover:bg-secondary hover:text-foreground"
              title="Limpar filtros"
            >
              <X className="h-3.5 w-3.5" />
              Limpar
            </button>
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-300 hover:brightness-110 active:scale-95 disabled:opacity-50"
              title="Sincronizar dados"
            >
              <RotateCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Atualizar
            </button>
          </div>
        </div>

        {/* Bottom Row: Filter Grid */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4 xl:grid-cols-8">
          
          <div className="col-span-1 md:col-span-2 flex items-center rounded-xl border border-border/40 bg-secondary/30 px-3 shadow-sm transition-all duration-300 hover:border-primary/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <CalendarDays className="h-4 w-4 text-muted-foreground shrink-0" />
            <input type="date" value={filters.dateStart} onChange={(e) => set("dateStart", e.target.value)} className={dateCls} title="Data Inicial" />
            <span className="text-muted-foreground/40 text-xs font-bold px-1">—</span>
            <input type="date" value={filters.dateEnd} onChange={(e) => set("dateEnd", e.target.value)} className={dateCls} title="Data Final" />
          </div>

          <div className="relative group">
            <select value={filters.specialty} onChange={(e) => set("specialty", e.target.value)} className={selectCls}>
              <option value="">Especialidade</option>
              {specialties.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none transition-transform group-hover:text-primary" />
          </div>
          
          <div className="relative group">
            <select value={filters.sector} onChange={(e) => set("sector", e.target.value)} className={selectCls}>
              <option value="">Setor</option>
              {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none transition-transform group-hover:text-primary" />
          </div>

          <div className="relative group">
            <select value={filters.surgeon} onChange={(e) => set("surgeon", e.target.value)} className={selectCls}>
              <option value="">Cirurgião</option>
              {surgeons.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none transition-transform group-hover:text-primary" />
          </div>

          <div className="relative group">
            <select value={filters.procedure} onChange={(e) => set("procedure", e.target.value)} className={selectCls}>
              <option value="">Procedimento</option>
              {procedures.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none transition-transform group-hover:text-primary" />
          </div>

          <div className="relative group">
            <select value={filters.reason} onChange={(e) => set("reason", e.target.value)} className={selectCls}>
              <option value="">Motivo Suspensão</option>
              {reasons.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none transition-transform group-hover:text-primary" />
          </div>

          <div className="relative group">
            <select value={filters.month} onChange={(e) => set("month", e.target.value)} className={selectCls}>
              <option value="">Mês</option>
              {months.map((s) => <option key={s} value={s}>{formatMonthBr(s)}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none transition-transform group-hover:text-primary" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
