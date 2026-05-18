import { Record } from "@/lib/sheet";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { generateInsights } from "@/lib/analytics";

export function InsightsPanel({ records }: { records: Record[] }) {
  const insights = generateInsights(records);
  return (
    <div className="card-surface relative overflow-hidden p-4">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
      <div className="relative">
        <div className="mb-3 flex items-center gap-2">
          <div className="rounded-md bg-primary/15 p-1.5 text-primary">
            <Sparkles className="h-4 w-4" />
          </div>
          <h3 className="font-display text-sm font-semibold">Insights Inteligentes</h3>
        </div>
        {insights.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Sem variações significativas no período selecionado.
          </p>
        ) : (
          <ul className="space-y-2">
            {insights.map((i, idx) => (
              <motion.li
                key={idx}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex gap-2 text-sm text-foreground"
              >
                <span className="mt-1 inline-block h-1.5 w-1.5 flex-none rounded-full bg-accent" />
                <span>{i}</span>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
