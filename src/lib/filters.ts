import { Record } from "./sheet";

export interface Filters {
  dateStart: string;
  dateEnd: string;
  specialty: string; // category
  surgeon: string;
  procedure: string;
  sector: string;
  reason: string;
  month: string;
  search: string;
}

export const emptyFilters: Filters = {
  dateStart: "",
  dateEnd: "",
  specialty: "",
  surgeon: "",
  procedure: "",
  sector: "",
  reason: "",
  month: "",
  search: "",
};

export function applyFilters(records: Record[], f: Filters): Record[] {
  const ds = f.dateStart ? new Date(f.dateStart) : null;
  const de = f.dateEnd ? new Date(f.dateEnd) : null;
  const q = f.search.trim().toLowerCase();
  return records.filter((r) => {
    if (f.specialty && r.category !== f.specialty) return false;
    if (f.sector && r.sector !== f.sector) return false;
    if (f.surgeon && r.surgeon !== f.surgeon) return false;
    if (f.procedure && r.procedure !== f.procedure) return false;
    if (f.reason && r.reason !== f.reason) return false;
    if (f.month && r.monthKey !== f.month) return false;
    if (ds && (!r.date || r.date < ds)) return false;
    if (de && (!r.date || r.date > de)) return false;
    if (q) {
      const hay = `${r.surgeon} ${r.procedure} ${r.reason} ${r.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function uniqueSorted<T>(arr: T[]): T[] {
  return Array.from(new Set(arr.filter(Boolean))).sort((a: any, b: any) =>
    String(a).localeCompare(String(b))
  );
}

export function formatMonthBr(yyyy_mm: string): string {
  if (!yyyy_mm) return "";
  const [y, m] = yyyy_mm.split("-");
  if (!y || !m) return yyyy_mm;
  const date = new Date(+y, +m - 1, 1);
  const str = date.toLocaleDateString("pt-BR", { month: "short", year: "numeric" });
  return str.charAt(0).toUpperCase() + str.slice(1).replace(".", "");
}
