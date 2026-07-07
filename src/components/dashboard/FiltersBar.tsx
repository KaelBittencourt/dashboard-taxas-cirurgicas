import { Filters, uniqueSorted } from "@/lib/filters";
import { Record } from "@/lib/sheet";
import { RotateCw, X, Filter, ChevronDown, CalendarDays, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState, useRef, useEffect, useCallback } from "react";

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
  "h-9 w-full appearance-none bg-secondary/30 border border-border/40 px-3 pr-8 text-[12px] font-medium text-foreground/90 outline-none transition-all duration-200 hover:bg-secondary/60 hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer rounded-lg shadow-sm";

const MONTHS_BR = [
  { value: "01", label: "Jan" },
  { value: "02", label: "Fev" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Abr" },
  { value: "05", label: "Mai" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Ago" },
  { value: "09", label: "Set" },
  { value: "10", label: "Out" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dez" },
];

/* ─── MultiSelect Dropdown ──────────────────────────────── */

interface MultiSelectProps {
  placeholder: string;
  selected: string[];
  options: { value: string; label: string }[];
  onChange: (values: string[]) => void;
  icon?: React.ReactNode;
}

function MultiSelect({ placeholder, selected, options, onChange, icon }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const toggle = useCallback((val: string) => {
    onChange(
      selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val]
    );
  }, [selected, onChange]);

  const clearAll = useCallback(() => onChange([]), [onChange]);

  const label = selected.length === 0
    ? placeholder
    : selected.length <= 3
      ? selected.map((v) => options.find((o) => o.value === v)?.label ?? v).join(", ")
      : `${selected.length} selecionados`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`${selectCls} flex items-center gap-2 text-left ${selected.length > 0 ? "border-primary/50 bg-primary/5" : ""}`}
      >
        {icon}
        <span className={`flex-1 truncate ${selected.length === 0 ? "text-muted-foreground" : "text-foreground"}`}>
          {label}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180 text-primary" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 top-[calc(100%+2px)] z-50 max-h-52 overflow-auto rounded-lg border border-border/60 bg-popover/95 p-1 shadow-xl backdrop-blur-xl"
          >
            {selected.length > 0 && (
              <button
                onClick={clearAll}
                className="mb-0.5 flex w-full items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold text-destructive/80 transition-colors hover:bg-destructive/10"
              >
                <X className="h-3 w-3" />
                Limpar
              </button>
            )}
            {options.map((opt) => {
              const isActive = selected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  onClick={() => toggle(opt.value)}
                  className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/80 hover:bg-secondary/60"
                  }`}
                >
                  <span
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-all duration-150 ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                        : "border-border/60 bg-secondary/30"
                    }`}
                  >
                    {isActive && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                  </span>
                  {opt.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── FiltersBar ──────────────────────────────────────────── */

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

  const years = useMemo(() => {
    const ys = records
      .map((r) => r.date?.getFullYear())
      .filter((y): y is number => y != null);
    return Array.from(new Set(ys)).sort((a, b) => b - a);
  }, [records]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) =>
    setFilters({ ...filters, [k]: v });

  const monthOptions = MONTHS_BR.map((m) => ({ value: m.value, label: m.label }));
  const yearOptions = years.map((y) => ({ value: String(y), label: String(y) }));

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="sticky top-0 z-30 mx-2 mt-3 sm:mx-3 md:mx-6"
    >
      <div className="flex flex-col gap-3 rounded-xl border border-border/40 bg-card/80 p-3 shadow-[0_4px_20px_rgb(0,0,0,0.08)] backdrop-blur-2xl sm:p-4">
        
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">
            <Filter className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Parâmetros de Análise</span>
            <span className="sm:hidden">Filtros</span>
          </div>

          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="hidden lg:inline-flex text-[10px] text-muted-foreground/60 mr-1 font-medium">
                Sync: {lastUpdated.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
            <button
              onClick={onReset}
              className="inline-flex h-7 items-center justify-center gap-1.5 rounded-lg border border-border/40 bg-secondary/40 px-2.5 text-[11px] font-semibold text-foreground/80 shadow-sm transition-all duration-200 hover:bg-secondary hover:text-foreground sm:px-3"
              title="Limpar filtros"
            >
              <X className="h-3 w-3" />
              <span className="hidden sm:inline">Limpar</span>
            </button>
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex h-7 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-[11px] font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-200 hover:brightness-110 active:scale-95 disabled:opacity-50 sm:px-4"
              title="Sincronizar dados"
            >
              <RotateCw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>
          </div>
        </div>

        {/* All filters in one compact grid */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7">
          <MultiSelect
            placeholder="Meses"
            selected={filters.selectedMonths}
            options={monthOptions}
            onChange={(vals) => set("selectedMonths", vals)}
            icon={<CalendarDays className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
          />
          <MultiSelect
            placeholder="Anos"
            selected={filters.selectedYears}
            options={yearOptions}
            onChange={(vals) => set("selectedYears", vals)}
          />

          <div className="relative group">
            <select value={filters.specialty} onChange={(e) => set("specialty", e.target.value)} className={selectCls}>
              <option value="">Especialidade</option>
              {specialties.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none group-hover:text-primary" />
          </div>
          
          <div className="relative group">
            <select value={filters.sector} onChange={(e) => set("sector", e.target.value)} className={selectCls}>
              <option value="">Setor</option>
              {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none group-hover:text-primary" />
          </div>

          <div className="relative group">
            <select value={filters.surgeon} onChange={(e) => set("surgeon", e.target.value)} className={selectCls}>
              <option value="">Cirurgião</option>
              {surgeons.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none group-hover:text-primary" />
          </div>

          <div className="relative group">
            <select value={filters.procedure} onChange={(e) => set("procedure", e.target.value)} className={selectCls}>
              <option value="">Procedimento</option>
              {procedures.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none group-hover:text-primary" />
          </div>

          <div className="relative group">
            <select value={filters.reason} onChange={(e) => set("reason", e.target.value)} className={selectCls}>
              <option value="">Motivo</option>
              {reasons.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none group-hover:text-primary" />
          </div>

        </div>
      </div>
    </motion.div>
  );
}
