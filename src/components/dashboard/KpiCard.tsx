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
  primary: "from-primary/20 to-transparent text-primary",
  accent: "from-accent/20 to-transparent text-accent",
  destructive: "from-destructive/20 to-transparent text-destructive",
  warning: "from-warning/20 to-transparent text-warning",
  success: "from-success/20 to-transparent text-success",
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
      className="card-surface group relative overflow-hidden p-4 text-left transition hover:border-primary/40"
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentMap[accent]} opacity-60`} />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-2 font-display text-2xl font-semibold text-foreground">{value}</div>
          {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
        </div>
        {Icon && (
          <div className={`rounded-md bg-card/80 p-2 ${accentMap[accent].split(" ")[2]}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      {typeof delta === "number" && (
        <div className={`relative mt-2 text-xs ${delta >= 0 ? "text-success" : "text-destructive"}`}>
          {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}% vs período anterior
        </div>
      )}
    </motion.button>
  );
}
