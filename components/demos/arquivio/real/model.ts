// Ponte entre o motor da demo (../engine.ts, sem LLM) e o formato de resposta da UI real
// (texto com "(fonte n)" + lista de fontes por documento). Arquivo novo, sem equivalente no Document-AI.
// Sem imports de valor (o motor entra por parâmetro): os testes rodam direto no Node
// (`node --test components/demos/arquivio/engine.test.mjs`).
import type { ArquivioDemoData, ArquivioRealUi, DemoDoc, PassageRef } from "@/content/demos/arquivio/types";
import type { AskOutcome } from "../engine";

/** Uma linha de FONTES: o documento e os trechos dele citados (o 1º é o que o leitor destaca). */
export type Source = { doc: DemoDoc; passages: number[]; tool: string };
export type Answer = { text: string; sources: Source[] };
export type Ask = (question: string, data: ArquivioDemoData) => AskOutcome;

/** Marcador de citação da UI real, "(fonte 1)", "(fontes 1 e 2)", estendido a EN ("(source 1)"). */
export const MARKER = /\s?\((?:fontes?|sources?)\s+\d+(?:\s*(?:,|e|and)\s*\d+)*\)/gi;

/** Números citados nos marcadores de um texto, na ordem. */
export const markerNumbers = (text: string) => [...text.matchAll(MARKER)].flatMap((m) => (m[0].match(/\d+/g) ?? []).map(Number));

/** O texto sem os marcadores (deve ser igual à resposta pré-escrita do motor). */
export const stripMarkers = (text: string) => text.replace(MARKER, "");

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

/**
 * "Perguntar só neste arquivo": a pergunta que começa com o prefixo do composer ("Sobre {file}: ")
 * fica restrita a esse documento. Devolve o documento e o resto da pergunta, ou null.
 */
export function scopeOf(question: string, prefix: string, docs: DemoDoc[]): { doc: DemoDoc; rest: string } | null {
  const [before = "", after = ""] = prefix.split("{file}");
  const q = question.trimStart();
  if (!q.toLowerCase().startsWith(before.toLowerCase())) return null;
  const tail = q.slice(before.length);
  const head = after.trimEnd().toLowerCase();
  for (const doc of docs) {
    const lead = (doc.title + head).toLowerCase();
    if (tail.toLowerCase().startsWith(lead)) return { doc, rest: tail.slice(lead.length).trim() };
  }
  return null;
}

/** O acervo visto por uma pergunta escopada: só o documento e as perguntas prontas que citam só ele. */
function scoped(data: ArquivioDemoData, doc: DemoDoc): ArquivioDemoData {
  return { ...data, docs: [doc], questions: data.questions.filter((q) => q.citations.every(([id]) => id === doc.id)) };
}

/** Pergunta → resposta no formato da UI real. `word` é o marcador do idioma ("fonte" / "source"). */
export function answerFor(question: string, data: ArquivioDemoData, ui: ArquivioRealUi, word: string, ask: Ask): Answer {
  const scope = scopeOf(question, ui.composer.askPrefix, data.docs);
  const base = scope ? scoped(data, scope.doc) : data;
  const outcome = ask(scope ? scope.rest : question, base);
  if (outcome.kind === "none") return { text: ui.chat.noAnswer, sources: [] };
  const sources = groupSources(outcome.citations, base);
  if (outcome.kind === "prewritten") {
    const pre = data.questions.find((q) => q.answer === outcome.answer);
    if (pre) return { text: pre.marked, sources };
  }
  const lines = sources.map((s, i) => `- ${s.doc.passages[s.passages[0] ?? 0]?.text ?? ""} (${word} ${i + 1})`);
  return { text: `${ui.chat.composedIntro}\n${lines.join("\n")}`, sources };
}

/** Ferramentas que a pergunta vai "ler" (uma por fonte distinta), para o status de leitura. */
export const toolsOf = (answer: Answer) => [...new Set(answer.sources.map((s) => s.tool))];

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (m, key: string) => (key in values ? String(values[key]) : m));
