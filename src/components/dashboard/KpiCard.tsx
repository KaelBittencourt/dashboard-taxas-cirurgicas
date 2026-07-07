import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  accent?: "primary" | "accent" | "destructive" | "warning" | "success" | "muted";
  delta?: number;
  onClick?: () => void;
  delay?: number;
}

const accentMap: Record<string, string> = {
  primary: "from-primary/15 to-transparent text-primary",
  accent: "from-accent/15 to-transparent text-accent",
  destructive: "from-destructive/12 to-transparent text-destructive",
  warning: "from-warning/15 to-transparent text-warning",
  success: "from-success/12 to-transparent text-success",
  muted: "from-muted/30 to-transparent text-foreground",
};

export function KpiCard({ label, value, hint, icon: Icon, accent = "primary", delta, onClick, delay = 0 }: Props) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="card-surface group relative overflow-hidden p-3 sm:p-4 text-left transition hover:border-primary/40"
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentMap[accent]} opacity-80`} />
      <div className="relative flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground truncate">{label}</div>
          <div className="mt-1 sm:mt-2 font-display text-lg sm:text-2xl font-semibold text-foreground">{value}</div>
          {hint && <div className="mt-0.5 text-[10px] sm:text-xs text-muted-foreground">{hint}</div>}
        </div>
        {Icon && (
          <div className={`rounded-md bg-muted/60 p-1.5 sm:p-2 ${accentMap[accent].split(" ")[2]}`}>
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        )}
      </div>
      {typeof delta === "number" && (
        <div className={`relative mt-1.5 sm:mt-2 text-[10px] sm:text-xs ${delta >= 0 ? "text-success" : "text-destructive"}`}>
          {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}% vs período anterior
        </div>
      )}
    </motion.button>
  );
}
