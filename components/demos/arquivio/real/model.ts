// Ponte entre o motor da demo (../engine.ts, sem LLM) e o formato de resposta da UI real
// (texto com "(fonte n)" + lista de fontes por documento). Arquivo novo, sem equivalente no Document-AI.
import type { ArquivioDemoData, ArquivioRealUi, DemoDoc, PassageRef } from "@/content/demos/arquivio/types";
import { askLibrary } from "../engine";

/** Uma linha de FONTES: o documento e os trechos dele citados (o 1º é o que o leitor destaca). */
export type Source = { doc: DemoDoc; passages: number[]; tool: string };
export type Answer = { text: string; sources: Source[] };

/** Agrupa as citações por documento, na ordem em que aparecem (o real deduplica por documento). */
export function groupSources(citations: PassageRef[], data: ArquivioDemoData): Source[] {
  const out: Source[] = [];
  for (const [docId, passage] of citations) {
    const doc = data.docs.find((d) => d.id === docId);
    if (!doc || !doc.passages[passage]) continue;
    const found = out.find((s) => s.doc.id === docId);
    if (found) found.passages.push(passage);
    else out.push({ doc, passages: [passage], tool: data.sources[doc.source] });
  }
  return out;
}

/** Pergunta → resposta no formato da UI real. `word` é o marcador do idioma ("fonte" / "source"). */
export function answerFor(question: string, data: ArquivioDemoData, ui: ArquivioRealUi, word: string): Answer {
  const outcome = askLibrary(question, data);
  if (outcome.kind === "none") return { text: ui.chat.noAnswer, sources: [] };
  const sources = groupSources(outcome.citations, data);
  if (outcome.kind === "prewritten") {
    const pre = data.questions.find((q) => q.answer === outcome.answer);
    return { text: pre?.marked ?? outcome.answer, sources };
  }
  const lines = sources.map((s, i) => `- ${s.doc.passages[s.passages[0] ?? 0]?.text ?? ""} (${word} ${i + 1})`);
  return { text: `${ui.chat.composedIntro}\n${lines.join("\n")}`, sources };
}

/** Ferramentas que a pergunta vai "ler" (uma por fonte distinta), para o status de leitura. */
export const toolsOf = (answer: Answer) => [...new Set(answer.sources.map((s) => s.tool))];

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (m, key: string) => (key in values ? String(values[key]) : m));
