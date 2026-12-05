/**
 * Motor da caixa "Pergunte ao arquivo" (direcao.md §1, §5.1). Não chama LLM: compara as
 * palavras da pergunta com as keywords das respostas pré-escritas de content/site/{pt,en}.
 *
 * Arquivo único e sem imports de valor de propósito: os testes rodam direto no Node
 * (`node --test lib/ask/*.test.mjs`), sem bundler nem runner extra.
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
    "projeto projetos project projects usa usar use uses mexe " +
    // Interrogativos que sobram das stopwords: "quanto ganha?" não pode virar "quanto tempo".
    "quanto quantos quantas much many onde where quando when"
  ).split(" "),
);

/**
 * Assuntos que o arquivo não responde de propósito (remuneração, dados pessoais). Se a
 * pergunta toca neles, o motor diz "não achei" em vez de arriscar uma resposta vizinha.
 */
const OFF_LIMITS = new Set(
  (
    "salario salarios salarial salary salaries ganha ganhar ganho ganhos remuneracao pretensao " +
    "wage wages compensation earn earns earning paid pay cobra cobrar idade age casado married " +
    "religiao religion"
  ).split(" "),
);

/** Pedido do endereço de um canal ("qual é o whatsapp?", "his email?") → entrada de contato. */
const HANDLE = new Set(
  "whatsapp zap wpp email mail telefone phone celular numero number linkedin github".split(" "),
);
const ADDRESS_CUE = new Set(
  "qual quais what whats onde where passa manda send give share numero number telefone phone celular endereco address link".split(
    " ",
  ),
);
const ACTION_CUE = new Set(
  "integrou integra integracao integracoes integrar integration integrations integrated api apis webhook chatbot bot".split(
    " ",
  ),
);

/** A pergunta pede o contato em si (e não fala de integração com o canal)? */
function asksForHandle(text: string): boolean {
  const words = text.split(" ");
  const handle = words.some((w) => HANDLE.has(w));
  const cue = words.some((w) => ADDRESS_CUE.has(w));
  const action = words.some((w) => ACTION_CUE.has(w));
  return handle && cue && !action;
}

/** Entrada de contato: a que tem "contato"/"contact" nas keywords. */
const isContactEntry = (e: AskEntry) =>
  e.keywords.some((k) => {
    const n = normalize(k);
    return n === "contato" || n === "contact";
  });

/**
 * "Quem é ele?", "sobre o Vitor", "who is he", "about him": perguntas sobre a pessoa em 3ª pessoa.
 * Todas as palavras são stopwords, então o motor não tem termo para pontuar; este padrão só
 * vale quando a pergunta inteira é isso (texto normalizado) e devolve a entrada `quem`.
 */
const ABOUT_PERSON =
  /^(?:(?:quem (?:e|eh|foi) |sobre |fale (?:me )?(?:sobre )?|me fale (?:sobre )?|who (?:is|s) |tell me about |about )(?:ele|o vitor|vitor|o vitor perez|vitor perez|him|he|vitor perez))$/;

/** Teto da pergunta: o input tem maxLength e o motor corta também (texto colado gigante). */
export const MAX_QUERY = 200;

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

type Concepts = ReturnType<typeof concepts>;

function rankConcepts(q: Concepts, raw: string, entries: AskEntry[]): AskMatch[] {
  const handle = asksForHandle(raw);
  return entries
    .map((entry, i) => ({ entry, score: scoreEntry(q, entry) + (handle && isContactEntry(entry) ? 3 : 0), i }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ entry, score }) => ({ entry, score }));
}

/** Todas as entradas com pontuação > 0, da melhor para a pior (empate: ordem do conteúdo). */
export function rank(query: string, entries: AskEntry[]): AskMatch[] {
  const q = query.slice(0, MAX_QUERY);
  return rankConcepts(concepts(q), normalize(q), entries);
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
  const q = query.slice(0, MAX_QUERY);
  const raw = normalize(q);
  const parsed = concepts(q);
  // Termos para o marca-texto: os da pergunta + sinônimos que ela acionou.
  const terms = [...new Set(parsed.list.flatMap((c) => c.forms))];
  const exact = entries.find((e) => normalize(e.question) === raw);
  if (exact) return { kind: "answer", entry: exact, terms };

  // Só stopwords sobre a pessoa ("quem é ele?"): sem termos o ranking é vazio; responde `quem`.
  if (!parsed.list.length && ABOUT_PERSON.test(raw)) {
    const who = entries.find((e) => e.id === "quem");
    if (who) return { kind: "answer", entry: who, terms };
  }

  const offLimits = raw.split(" ").some((w) => OFF_LIMITS.has(w));
  const ranked = rankConcepts(parsed, raw, entries);
  const top = ranked[0];
  if (!offLimits && top && top.score >= MIN_SCORE) return { kind: "answer", entry: top.entry, terms };

  const picked: AskEntry[] = [];
  const push = (e: AskEntry | undefined) => {
    if (e && !picked.includes(e) && picked.length < max) picked.push(e);
  };
  // Assunto fora do arquivo: sugere as perguntas padrão, não a "quase-resposta" vizinha.
  if (!offLimits) ranked.forEach((m) => push(m.entry));
  defaults.forEach((d) => push(entries.find((e) => normalize(e.question) === normalize(d))));
  entries.forEach(push);
  return { kind: "none", suggestions: picked };
}

/**
 * Pedaço de texto da resposta. `hit` = termo da pergunta (vira marca-texto, sem a pontuação
 * colada); `word` = índice da palavra a que o pedaço pertence (para o streaming por palavra).
 */
export type Segment = { text: string; hit: boolean; space: boolean; word: number };

/** Total de palavras de uma lista de segmentos. */
export const wordCount = (segs: Segment[]) => (segs.length ? segs[segs.length - 1]!.word + 1 : 0);

/**
 * Quebra a resposta em palavras e espaços (para o "streaming" palavra a palavra) e marca as
 * palavras que casam com os termos da pergunta.
 */
export function segment(answer: string, terms: string[]): Segment[] {
  const useful = terms.filter((t) => t.length >= 2);
  const isHit = (piece: string) => {
    const core = normalize(piece);
    if (!core) return false;
    // Termos curtos ("ai", "ia") só por igualdade exata; os demais também por radical/typo.
    return useful.some(
      (t) =>
        core === t ||
        core.split(" ").some((c) => c === t || (c.length >= 3 && t.length >= 3 && wordScore(t, c) > 0)),
    );
  };
  const out: Segment[] = [];
  let word = -1;
  for (const text of answer.split(/(\s+)/)) {
    if (!text) continue;
    if (/^\s+$/.test(text)) {
      out.push({ text, hit: false, space: true, word: Math.max(word, 0) });
      continue;
    }
    word++;
    // "(Django," → "(" + "Django" + ","; % e + ficam no miolo ("80%", "n+1").
    const m = /^([^\p{L}\p{N}%+]*)([\s\S]*?)([^\p{L}\p{N}%+]*)$/u.exec(text);
    const [, pre = "", core = "", post = ""] = m ?? [];
    if (!core) {
      out.push({ text, hit: false, space: false, word });
      continue;
    }
    if (pre) out.push({ text: pre, hit: false, space: false, word });
    out.push({ text: core, hit: isHit(core), space: false, word });
    if (post) out.push({ text: post, hit: false, space: false, word });
  }
  return out;
}
