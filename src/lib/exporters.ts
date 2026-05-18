import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Record } from "@/lib/sheet";

export async function exportPng(node: HTMLElement, filename = "dashboard.png") {
  const canvas = await html2canvas(node, {
    backgroundColor: "#0f1419",
    scale: 2,
    useCORS: true,
  });
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename;
  a.click();
}

export async function exportPdf(node: HTMLElement, filename = "dashboard.pdf") {
  const canvas = await html2canvas(node, { backgroundColor: "#0f1419", scale: 2, useCORS: true });
  const img = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    orientation: canvas.width > canvas.height ? "l" : "p",
    unit: "pt",
    format: [canvas.width, canvas.height],
  });
  pdf.addImage(img, "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save(filename);
}

export function exportExcel(records: Record[], filename = "dashboard.xlsx") {
  const data = records.map((r) => ({
    Especialidade: r.category,
    Setor: r.sector,
    Data: r.date ? r.date.toLocaleDateString("pt-BR") : "",
    Procedimento: r.procedure,
    Cirurgião: r.surgeon,
    Previstas: r.planned,
    Realizadas: r.performed,
    Faltantes: r.missed,
    Canceladas: r.cancelled,
    Excedentes: r.excess,
    Encaixes: r.encaixe,
    Reintervenções: r.reintervention,
    Motivo: r.reason,
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Cirurgias");
  XLSX.writeFile(wb, filename);
}
