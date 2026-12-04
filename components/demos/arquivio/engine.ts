/**
 * Motor da demo do Arquivio (direcao.md §6.1). Nada de LLM nem de vetores de verdade:
 * - Textual: casa a PALAVRA EXATA (normalizada) e exige todos os termos, como um
 *   `plainto_tsquery` de full-text search.
 * - Semântica: cada trecho tem "conceitos" pré-calculados (o embedding simulado); a consulta
 *   é levada para os mesmos conceitos por sinônimos e radical. Termo diferente, ideia igual.
 *
 * Arquivo sem imports de valor: os testes rodam direto no Node (`node --test components/demos/arquivio/engine.test.mjs`).
 */
import type { ArquivioDemoData, DemoDoc, PassageRef } from "@/content/demos/arquivio/types";

export type SearchMode = "text" | "semantic";

/** Sem acento, minúsculas, pontuação vira espaço. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9%]+/g, " ")
    .trim();
}

export function tokens(text: string): string[] {
  const n = normalize(text);
  return n ? n.split(" ") : [];
}

/** Radical bem leve (PT + EN), só para a busca semântica: "descansar" ≈ "descanso". */
export function stem(word: string): string {
  const s = word.replace(/(coes|cao|mente|ando|endo|indo|ing|ed|ar|er|ir|os|as|es|o|a|e|s)$/, "");
  return s.length >= 4 ? s : word;
}

/** Termos úteis da consulta para a busca textual (sem stopwords, sem repetição). */
export function queryTerms(query: string, stopwords: string[]): string[] {
  const stop = new Set(stopwords.map(normalize));
  return [...new Set(tokens(query).filter((t) => t.length >= 2 && !stop.has(t)))];
}

/** "Por que aproximou": termo da consulta → conceito. */
export type ConceptHit = { term: string; concept: string; label: string };

/** Leva a consulta para conceitos: frase exata ("home office") ou palavra/radical. */
export function queryConcepts(query: string, data: ArquivioDemoData): ConceptHit[] {
  const qTokens = tokens(query);
  const padded = ` ${qTokens.join(" ")} `;
  const hits: ConceptHit[] = [];
  for (const [concept, { label, terms }] of Object.entries(data.concepts)) {
    for (const raw of terms) {
      const term = normalize(raw);
      let found: string | null = null;
      if (term.includes(" ")) {
        if (padded.includes(` ${term} `)) found = term;
      } else {
        found = qTokens.find((t) => t === term || (t.length >= 4 && stem(t) === stem(term))) ?? null;
      }
      if (found) {
        hits.push({ term: found, concept, label });
        break;
      }
    }
  }
  return hits;
}

export type PassageHit = { index: number; score: number };

export type DocResult = {
  doc: DemoDoc;
  score: number;
  /** Trechos que casaram, do mais forte para o mais fraco. */
  passages: PassageHit[];
};

export type SearchOutcome = {
  mode: SearchMode;
  results: DocResult[];
  /** Termos exigidos (textual). */
  terms: string[];
  /** Conceitos encontrados (semântica). */
  concepts: ConceptHit[];
};

function collect(data: ArquivioDemoData, scorer: (text: string, concepts: string[]) => number): DocResult[] {
  const out: DocResult[] = [];
  for (const doc of data.docs) {
    const passages: PassageHit[] = [];
    doc.passages.forEach((p, index) => {
      const score = scorer(p.text, p.concepts);
      if (score > 0) passages.push({ index, score });
    });
    passages.sort((a, b) => b.score - a.score || a.index - b.index);
    const top = passages[0];
    if (!top) continue;
    // Melhor trecho manda; os demais somam pouco (documento com mais evidência sobe um pouco).
    const score = top.score + passages.slice(1).reduce((s, p) => s + p.score * 0.1, 0);
    out.push({ doc, score, passages });
  }
  return out.sort((a, b) => b.score - a.score);
}

export function search(query: string, mode: SearchMode, data: ArquivioDemoData): SearchOutcome {
  const terms = queryTerms(query, data.stopwords);
  if (mode === "text") {
    const results =
      terms.length === 0
        ? []
        : collect(data, (text) => {
            const words = tokens(text);
            const set = new Set(words);
            if (!terms.every((t) => set.has(t))) return 0;
            return words.filter((w) => terms.includes(w)).length;
          });
    return { mode, results, terms, concepts: [] };
  }
  const concepts = queryConcepts(query, data);
  const wanted = new Set(concepts.map((c) => c.concept));
  const results =
    wanted.size === 0
      ? []
      : collect(data, (text, passageConcepts) => {
          const overlap = passageConcepts.filter((c) => wanted.has(c)).length;
          if (overlap === 0) return 0;
          // Conceitos em comum + bônus se o conceito PRINCIPAL do trecho (o 1º) bateu: o trecho
          // que é "sobre" a ideia vence o que só a menciona. Palavra literal só desempata.
          const primary = passageConcepts[0] !== undefined && wanted.has(passageConcepts[0]) ? 0.5 : 0;
          const literal = tokens(text).filter((w) => terms.includes(w)).length;
          return overlap + primary + literal * 0.1;
        });
  return { mode, results, terms, concepts };
}

/** Pedaço de texto para marca-texto. */
export type Mark = { text: string; hit: boolean };

/**
 * Quebra o texto em palavras e marca as que casam: na textual, a palavra exata; na semântica,
 * também os sinônimos e radicais dos conceitos encontrados.
 */
export function highlight(text: string, outcome: Pick<SearchOutcome, "mode" | "terms" | "concepts">, data: ArquivioDemoData): Mark[] {
  const exact = new Set(outcome.terms);
  const stems = new Set<string>();
  if (outcome.mode === "semantic") {
    for (const hit of outcome.concepts) {
      for (const raw of data.concepts[hit.concept]?.terms ?? []) {
        for (const t of tokens(raw)) if (t.length >= 3) stems.add(stem(t));
      }
    }
    for (const t of outcome.terms) stems.add(stem(t));
  }
  const marks: Mark[] = [];
  for (const piece of text.split(/(\s+)/)) {
    if (!piece) continue;
    const parts = tokens(piece);
    const hit =
      parts.length > 0 &&
      parts.some((w) => exact.has(w) || (outcome.mode === "semantic" && w.length >= 3 && stems.has(stem(w))));
    const last = marks[marks.length - 1];
    // Junta vizinhos com o mesmo estado (menos nós no DOM).
    if (last && last.hit === hit) last.text += piece;
    else marks.push({ text: piece, hit });
  }
  // Espaços entre duas marcas ficam fora do marca-texto.
  return marks;
}

export type AskOutcome =
  | { kind: "prewritten"; answer: string; citations: PassageRef[] }
  | { kind: "composed"; citations: PassageRef[]; search: SearchOutcome }
  | { kind: "none" };

/** Pergunta ao acervo: pergunta sugerida → resposta pré-escrita; senão, junta os 2 melhores trechos. */
export function askLibrary(question: string, data: ArquivioDemoData): AskOutcome {
  const q = normalize(question);
  if (!q) return { kind: "none" };
  const pre = data.questions.find((item) => normalize(item.question) === q);
  if (pre) return { kind: "prewritten", answer: pre.answer, citations: pre.citations };
  const outcome = search(question, "semantic", data);
  const citations: PassageRef[] = outcome.results
    .slice(0, 2)
    .flatMap((r): PassageRef[] => (r.passages[0] ? [[r.doc.id, r.passages[0].index]] : []));
  return citations.length ? { kind: "composed", citations, search: outcome } : { kind: "none" };
}

/**
 * Termo como a pessoa digitou (com acento e caixa): "almoco" → "almoço", "lgpd" → "LGPD".
 * Frases ("home office") são remontadas palavra a palavra. Sem correspondência, devolve o termo.
 */
export function displayTerm(query: string, term: string): string {
  const words = query.split(/[^\p{L}\p{N}%]+/u).filter(Boolean);
  const byNorm = new Map(words.map((w) => [normalize(w), w] as const));
  return term
    .split(" ")
    .map((t) => byNorm.get(t) ?? t)
    .join(" ");
}

export function countLabel(n: number, labels: { zero: string; one: string; other: string }): string {
  if (n === 0) return labels.zero;
  if (n === 1) return labels.one;
  return labels.other.replace("{n}", String(n));
}
