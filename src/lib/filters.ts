import { Record } from "./sheet";

export interface Filters {
  selectedMonths: string[]; // ["01","03"] etc
  selectedYears: string[];   // ["2024","2025"] etc
  specialty: string; // category
  surgeon: string;
  procedure: string;
  sector: string;
  reason: string;
  search: string;
}

export const emptyFilters: Filters = {
  selectedMonths: [],
  selectedYears: [],
  specialty: "",
  surgeon: "",
  procedure: "",
  sector: "",
  reason: "",
  search: "",
};

export function applyFilters(records: Record[], f: Filters): Record[] {
  const q = f.search.trim().toLowerCase();
  return records.filter((r) => {
    if (f.specialty && r.category !== f.specialty) return false;
    if (f.sector && r.sector !== f.sector) return false;
    if (f.surgeon && r.surgeon !== f.surgeon) return false;
    if (f.procedure && r.procedure !== f.procedure) return false;
    if (f.reason && r.reason !== f.reason) return false;

    // Month/Year filtering
    if (f.selectedYears.length > 0) {
      if (!r.date) return false;
      if (!f.selectedYears.includes(String(r.date.getFullYear()))) return false;
    }
    if (f.selectedMonths.length > 0) {
      if (!r.date) return false;
      const m = String(r.date.getMonth() + 1).padStart(2, "0");
      if (!f.selectedMonths.includes(m)) return false;
    }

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
