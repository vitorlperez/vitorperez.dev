/**
 * Motor da caixa "Pergunte ao arquivo" (direcao.md §1, §5.1). Não chama LLM: compara as
 * palavras da pergunta com as keywords das respostas pré-escritas de content/site/{pt,en}.
 *
 * Arquivo único e sem imports de valor de propósito: os testes rodam direto no Node
 * (`node --test lib/ask/`), sem bundler nem runner extra.
 */
import type { AskEntry } from "@/content/site/types";

/** Sem acento, minúsculas, pontuação vira espaço ("Multi-Tenant?" → "multi tenant"). */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9%+]+/g, " ")
    .trim();
}

/** Palavras que não ajudam a achar a resposta (PT + EN). */
const STOPWORDS = new Set(
  (
    "a o as os um uma uns umas de do da dos das em no na nos nas com por para pra pro que qual " +
    "quais quem como e ou se ja ele ela dele dela seu sua isso esse essa este esta eh e foi ser " +
    "tem ter sobre me mim voce vc vitor perez la ta faz fez sabe " +
    "the an of in on at to for with by is are was were be been has have had does do did he his " +
    "him it its this that what which who how about any ever can could would you your vitor"
  ).split(" "),
);

/**
 * Sinônimos e variações que as keywords do conteúdo não cobrem. Cada grupo é expandido como
 * um todo: se a pergunta tem um termo do grupo, todos os outros também contam.
 */
const SYNONYM_GROUPS: string[][] = [
  ["multi tenant", "multitenant", "multitenancy", "multi tenancy", "tenant", "tenants", "inquilino"],
  ["llm", "llms", "ia", "ai", "inteligencia artificial", "artificial intelligence", "genai", "gpt", "openai"],
  ["contato", "contact", "contatar", "falar", "reach", "email", "mail", "talk"],
  ["hoje", "today", "now", "agora", "currently", "atualmente", "atual", "current", "nowadays"],
  ["trabalha", "trabalho", "trabalhando", "works", "working", "job", "emprego"],
  ["remoto", "remote", "remotamente", "remotely", "home office", "anywhere"],
  ["ingles", "english"],
  ["performance", "desempenho", "otimizar", "optimize", "optimise", "speed", "velocidade", "rapido", "fast"],
  ["experiencia", "experience", "anos", "years", "tempo", "carreira", "career"],
  ["front", "frontend", "front end", "interface", "ui"],
  ["stack", "tecnologias", "tecnologia", "technologies", "tech", "ferramentas", "tools"],
  ["aws", "amazon", "cloud", "nuvem"],
  ["crise", "crisis", "incidente", "incident", "outage", "estabilizar", "stabilize"],
  ["whatsapp", "zap", "wpp"],
  ["contratar", "hire", "hiring", "vaga", "job offer"],
];

const SYNONYM_INDEX = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  const norm = group.map(normalize);
  for (const term of norm) SYNONYM_INDEX.set(term, norm);
}

/** Radical grosseiro PT/EN: corta plural, sufixos e vogal final ("integrou" ≈ "integração"). */
function stem(word: string): string {
  if (word.length <= 4) return word;
  const cut = word
    .replace(/(mente|ments?|coes|cao|ings?|ed|ou|ava|aram|ando|endo|ies)$/, "")
    .replace(/(es|s)$/, "");
  return cut.length > 4 ? cut.replace(/[aeo]$/, "") : cut;
}

function editDistanceAtMost1(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/**
 * Quanto um termo da pergunta casa com uma palavra: 1 exato, 0.75 por radical, 0.6 por typo
 * (1 edição, só em palavras ≥ 6 letras com a mesma inicial: "arquvio" sim, "react"/"reach" não).
 */
function wordScore(q: string, w: string): number {
  if (q === w) return 1;
  if (q.length >= 4 && w.length >= 4 && stem(q) === stem(w)) return 0.75;
  if (q.length >= 6 && w.length >= 6 && q[0] === w[0] && editDistanceAtMost1(q, w)) return 0.6;
  return 0;
}

/** Palavras genéricas: ajudam, mas não decidem sozinhas contra um termo específico. */
const WEAK = new Set(
  (
    "experiencia experience trabalho trabalhou work worked works sistema sistemas system systems " +
    "projeto projetos project projects usa usar use uses mexe"
  ).split(" "),
);

/** Tokens úteis da pergunta (sem stopwords). */
export function queryTerms(query: string): string[] {
  return normalize(query)
    .split(" ")
    .filter((t) => t && !STOPWORDS.has(t));
}

/** Frase normalizada contida em `hay` respeitando fronteira de palavra. */
function containsPhrase(hay: string, phrase: string): boolean {
  return ` ${hay} `.includes(` ${phrase} `);
}

/** Um conceito da pergunta: o termo original + formas equivalentes (sinônimos). */
type Concept = { term: string; forms: string[]; weight: number };

/**
 * Quebra a pergunta em conceitos. Frases de sinônimo ("inteligencia artificial") viram um
 * conceito só; cada palavra restante vira outro, com o grupo de sinônimos que ela aciona
 * (também por radical/typo: "multitenancy", "trabalhou").
 */
function concepts(query: string): { text: string; list: Concept[] } {
  const words = queryTerms(query);
  let text = words.join(" ");
  const list: Concept[] = [];
  for (const [term, group] of SYNONYM_INDEX) {
    if (term.includes(" ") && containsPhrase(text, term)) {
      list.push({ term, forms: group, weight: 1 });
      text = ` ${text} `.replace(` ${term} `, " ").trim();
    }
  }
  for (const w of new Set(text.split(" ").filter(Boolean))) {
    const forms = new Set([w]);
    for (const [term, group] of SYNONYM_INDEX) {
      if (!term.includes(" ") && wordScore(w, term) > 0) group.forEach((g) => forms.add(g));
    }
    list.push({ term: w, forms: [...forms], weight: WEAK.has(w) ? 0.4 : 1 });
  }
  return { text: words.join(" "), list };
}

/** Melhor casamento de um conceito com as keywords de uma entrada (0 a 1). */
function conceptScore(c: Concept, keywords: string[]): number {
  let best = 0;
  for (const kw of keywords) {
    for (const f of c.forms) {
      const own = f === c.term ? 1 : 0.85; // forma original vale mais que sinônimo
      let s = 0;
      if (kw.includes(" ") || f.includes(" ")) {
        if (kw === f) s = 1;
        else if (!f.includes(" ") && kw.split(" ").some((part) => wordScore(f, part) === 1)) s = 0.5;
      } else s = wordScore(f, kw);
      if (s * own > best) best = s * own;
    }
  }
  return best;
}

/** Pontuação de uma entrada: soma por conceito (cada conceito conta uma vez). */
function scoreEntry(q: { text: string; list: Concept[] }, entry: AskEntry): number {
  if (!q.text) return 0;
  const keywords = entry.keywords.map(normalize).filter(Boolean);
  let score = 0;
  // Frase exata de keyword na pergunta ("banco por cliente", "github actions"): bônus.
  for (const kw of keywords) if (kw.includes(" ") && containsPhrase(q.text, kw)) score += 0.75;
  for (const c of q.list) score += 1.5 * c.weight * conceptScore(c, keywords);
  // A pergunta canônica também conta, com peso menor (cobre perguntas quase iguais).
  const qWords = queryTerms(entry.question);
  for (const c of q.list) {
    if (qWords.some((qw) => wordScore(c.term, qw) > 0)) score += 0.5 * c.weight;
  }
  return score;
}

export type AskMatch = { entry: AskEntry; score: number };

export type AskResult =
  | { kind: "answer"; entry: AskEntry; terms: string[] }
  | { kind: "none"; suggestions: AskEntry[] };

/** Pontuação mínima para responder; abaixo disso, "não achei" honesto. */
export const MIN_SCORE = 1.1;

/** Todas as entradas com pontuação > 0, da melhor para a pior (empate: ordem do conteúdo). */
export function rank(query: string, entries: AskEntry[]): AskMatch[] {
  const q = concepts(query);
  return entries
    .map((entry, i) => ({ entry, score: scoreEntry(q, entry), i }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ entry, score }) => ({ entry, score }));
}

/**
 * Responde uma pergunta. Pergunta igual a uma pergunta canônica responde direto.
 * Sem resposta: até `max` sugestões (as quase-respostas primeiro, depois as padrão).
 */
export function ask(
  query: string,
  entries: AskEntry[],
  defaults: string[] = [],
  max = 4,
): AskResult {
  // Termos para o marca-texto: os da pergunta + sinônimos que ela acionou.
  const terms = [...new Set(concepts(query).list.flatMap((c) => c.forms))];
  const exact = entries.find((e) => normalize(e.question) === normalize(query));
  if (exact) return { kind: "answer", entry: exact, terms };

  const ranked = rank(query, entries);
  const top = ranked[0];
  if (top && top.score >= MIN_SCORE) return { kind: "answer", entry: top.entry, terms };

  const picked: AskEntry[] = [];
  const push = (e: AskEntry | undefined) => {
    if (e && !picked.includes(e) && picked.length < max) picked.push(e);
  };
  ranked.forEach((m) => push(m.entry));
  defaults.forEach((d) => push(entries.find((e) => normalize(e.question) === normalize(d))));
  entries.forEach(push);
  return { kind: "none", suggestions: picked };
}

/** Pedaço de texto da resposta; `hit` = termo da pergunta (vira marca-texto). */
export type Segment = { text: string; hit: boolean; space: boolean };

/**
 * Quebra a resposta em palavras e espaços (para o "streaming" palavra a palavra) e marca as
 * palavras que casam com os termos da pergunta.
 */
export function segment(answer: string, terms: string[]): Segment[] {
  const useful = terms.filter((t) => t.length >= 2);
  return answer
    .split(/(\s+)/)
    .filter(Boolean)
    .map((text) => {
      if (/^\s+$/.test(text)) return { text, hit: false, space: true };
      const core = normalize(text);
      // Termos curtos ("ai", "ia") só por igualdade exata; os demais também por radical/typo.
      const hit = useful.some(
        (t) =>
          core === t ||
          core.split(" ").some((c) => c === t || (c.length >= 3 && t.length >= 3 && wordScore(t, c) > 0)),
      );
      return { text, hit, space: false };
    });
}
