import Papa from "papaparse";

const SHEET_ID = "1GD3hWpw4CCO8uZaAxyHLu0wBbILQJAOLJJ9SVSWxG0Q";
export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv`;

export type Category = "OFTALMO" | "VASCULAR" | "CIRURGIA GERAL";

export interface Record {
  id: number;
  timestamp: Date | null;
  category: Category;
  date: Date | null;
  monthKey: string; // YYYY-MM
  procedure: string;
  surgeon: string;
  reason: string;
  planned: number;
  performed: number;
  missed: number;
  cancelled: number;
  excess: number;
  encaixe: number;
  reintervention: number;
  sector: string; // = category for filtering
}

const parseDate = (s: string): Date | null => {
  if (!s) return null;
  // DD/MM/YYYY or DD/MM/YYYY HH:MM:SS
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{1,2}):?(\d{1,2})?)?/);
  if (!m) return null;
  const [, d, mo, y, h, mi, se] = m;
  return new Date(+y, +mo - 1, +d, +(h ?? 0), +(mi ?? 0), +(se ?? 0));
};

const n = (v: string): number => {
  if (!v) return 0;
  const x = parseFloat(String(v).replace(",", "."));
  return Number.isFinite(x) ? x : 0;
};

const monthKey = (d: Date | null) =>
  d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` : "";

export function toTitleCase(str: string): string {
  const lowers = ["de", "da", "do", "das", "dos", "e", "em", "na", "no", "com", "por"];
  return str
    .toLowerCase()
    .split(/\s+/)
    .map((word) => 
      lowers.includes(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

export function normalizeString(str: string | undefined | null): string {
  if (!str) return "";
  const cleaned = str.trim().replace(/\s+/g, " ");
  return toTitleCase(cleaned);
}

export function parseCsv(csv: string): Record[] {
  const { data } = Papa.parse<string[]>(csv, { skipEmptyLines: true });
  if (!data.length) return [];
  const rows = data.slice(1);
  const out: Record[] = [];
  rows.forEach((r, i) => {
    const cat = (r[1] || "").trim().toUpperCase() as Category;
    if (!["OFTALMO", "VASCULAR", "CIRURGIA GERAL"].includes(cat)) return;
    const ts = parseDate(r[0]);
    let rec: Record;
    if (cat === "OFTALMO") {
      const date = parseDate(r[8]);
      rec = {
        id: i,
        timestamp: ts,
        category: cat,
        date,
        monthKey: monthKey(date),
        procedure: normalizeString(r[9]),
        surgeon: normalizeString(r[18]),
        reason: normalizeString(r[14]),
        planned: n(r[10]),
        performed: n(r[11]),
        missed: n(r[12]),
        cancelled: n(r[13]),
        excess: 0,
        encaixe: n(r[15]),
        reintervention: n(r[16]),
        sector: "Oftalmologia",
      };
    } else if (cat === "VASCULAR") {
      const date = parseDate(r[19]);
      rec = {
        id: i,
        timestamp: ts,
        category: cat,
        date,
        monthKey: monthKey(date),
        procedure: normalizeString("Vascular"),
        surgeon: normalizeString(r[24]),
        reason: "",
        planned: n(r[20]),
        performed: n(r[21]),
        missed: n(r[22]),
        cancelled: 0,
        excess: n(r[23]),
        encaixe: 0,
        reintervention: 0,
        sector: "Vascular",
      };
    } else {
      const date = parseDate(r[25]);
      rec = {
        id: i,
        timestamp: ts,
        category: cat,
        date,
        monthKey: monthKey(date),
        procedure: normalizeString(r[26]),
        surgeon: normalizeString(r[31]),
        reason: "",
        planned: n(r[27]),
        performed: n(r[28]),
        missed: n(r[29]),
        cancelled: 0,
        excess: n(r[30]),
        encaixe: 0,
        reintervention: 0,
        sector: "Cirurgia Geral",
      };
    }
    out.push(rec);
  });
  return out;
}

const CACHE_KEY = "sheet-cache-v1";

export async function fetchSheet(): Promise<Record[]> {
  try {
    const url = `${SHEET_URL}&_t=${Date.now()}`;
    const res = await fetch(url, { 
      cache: "no-store",
      headers: { "Pragma": "no-cache", "Cache-Control": "no-cache" }
    });
    if (!res.ok) throw new Error("Falha ao buscar planilha");
    const text = await res.text();
    const recs = parseCsv(text);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), csv: text }));
    } catch {}
    return recs;
  } catch (e) {
    const cached = typeof localStorage !== "undefined" ? localStorage.getItem(CACHE_KEY) : null;
    if (cached) {
      const { csv } = JSON.parse(cached);
      return parseCsv(csv);
    }
    throw e;
  }
}
