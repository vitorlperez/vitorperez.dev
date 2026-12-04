// Adaptado de Document-AI/frontend/app/library-view-logic.ts @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Cópia direta do mapa extensão → família de ícone (sem tipo MIME, sem preferência salva, sem Espaços).

export type FileKind = "pdf" | "doc" | "sheet" | "slides" | "image" | "generic";
export type LibraryViewMode = "list" | "grid";

const EXTENSIONS: Record<string, FileKind> = {
  pdf: "pdf",
  doc: "doc", docx: "doc", odt: "doc", rtf: "doc", txt: "doc", md: "doc", pages: "doc",
  xls: "sheet", xlsx: "sheet", xlsm: "sheet", csv: "sheet", ods: "sheet", tsv: "sheet", numbers: "sheet",
  ppt: "slides", pptx: "slides", odp: "slides", key: "slides",
  png: "image", jpg: "image", jpeg: "image", gif: "image", webp: "image", svg: "image",
};

/** Família de ícone dos cartões pelo nome do arquivo (a extensão manda). */
export function fileKind(name: string): FileKind {
  const dot = name.lastIndexOf(".");
  const extension = dot >= 0 ? name.slice(dot + 1).trim().toLowerCase() : "";
  return EXTENSIONS[extension] ?? "generic";
}

/** Filtro por nome da Biblioteca (sem acento, sem caixa). */
export function matchesName(name: string, query: string): boolean {
  const norm = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const q = norm(query.trim());
  return q.length === 0 || norm(name).includes(q);
}
