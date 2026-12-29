import type { PagePerformanceItem } from "./types";
export function csvCell(value:unknown) {
  const text=String(value ?? "").replace(/"/g,'""').replace(/[\r\n]+/g," ");
  return /^[=+@-]/.test(text.trimStart()) ? "'"+text : text;
}

export function pagesCsv(pages: PagePerformanceItem[]) {
  let csv = "Path,Nama Halaman,Kategori,Views,Unique Visitors,Sessions,Avg Active Time (s),Scroll Depth (%),Exits,Status,Rekomendasi\n";
  pages.forEach((p) => {
    csv += `"${csvCell(p.path)}","${csvCell(p.name)}","${csvCell(p.category)}",${p.views},${p.uniqueVisitors},${p.sessions},${p.avgActiveTimeSeconds},${p.avgScrollDepth},${p.exits},"${p.status}","${csvCell(p.recommendation || "")}"\n`;
  });
  return csv;
}
