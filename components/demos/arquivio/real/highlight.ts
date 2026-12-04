// Adaptado de Document-AI/frontend/app/file-viewer-logic.ts @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Cópia direta só da parte de destaque (o resto do arquivo é do pdf.js/docx-preview, que a demo não usa).

/** Destaque numa linha de fonte depois do clique no [N]: some em alguns segundos ou quando outro é escolhido. */
export const HIGHLIGHT_MS = 6000;
export type SourceHighlight = { number: number; nonce: number } | null;
export function nextHighlight(current: SourceHighlight, number: number): NonNullable<SourceHighlight> {
  return { number, nonce: (current?.nonce ?? 0) + 1 };
}
export const isHighlighted = (current: SourceHighlight, number: number) => current !== null && current.number === number;

/** A quais fontes um [N] pode apontar (1-based, dentro da lista). */
export const citationTarget = (number: number, total: number): number | null => (Number.isInteger(number) && number >= 1 && number <= total ? number : null);

/** Quebra o trecho em volta da citação (ignorando reticências no fim) para destacar a evidência. */
export function splitHighlight(text: string, excerpt: string): [string, string, string] | null {
  const needle = excerpt.replace(/…$/, "").trim();
  if (needle.length < 8) return null;
  const at = text.toLowerCase().indexOf(needle.toLowerCase());
  return at < 0 ? null : [text.slice(0, at), text.slice(at, at + needle.length), text.slice(at + needle.length)];
}
