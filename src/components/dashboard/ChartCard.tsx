import { motion } from "framer-motion";
import { ReactNode } from "react";

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
  delay?: number;
}

export function ChartCard({ title, subtitle, children, className = "", action, delay = 0 }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`card-surface flex flex-col p-3 sm:p-4 ${className}`}
    >
      <div className="mb-2 sm:mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-xs sm:text-sm font-semibold text-foreground">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[10px] sm:text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </motion.section>
  );
}
