// Testes do motor da caixa "Pergunte ao arquivo". Rodar: node --test lib/ask/*.test.mjs
// (Node ≥ 23.6 remove os tipos dos .ts sozinho; o conteúdo real de content/site é usado.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { ask, normalize, rank, segment, wordCount, MAX_QUERY } from "./engine.ts";
import pt from "../../content/site/pt/index.ts";
import en from "../../content/site/en/index.ts";

const answerId = (dict, q) => {
  const r = ask(q, dict.ask, dict.hero.ask.suggestions);
  return r.kind === "answer" ? r.entry.id : null;
};

test("PT e EN têm as mesmas entradas e as sugestões casam com perguntas canônicas", () => {
  assert.deepEqual(pt.ask.map((e) => e.id), en.ask.map((e) => e.id));
  for (const dict of [pt, en]) {
    assert.ok(dict.ask.length >= 13);
    for (const s of dict.hero.ask.suggestions) {
      assert.ok(dict.ask.some((e) => normalize(e.question) === normalize(s)), s);
    }
  }
});

test("normalize tira acento, caixa e pontuação", () => {
  assert.equal(normalize("Já fez MULTI-TENANT?"), "ja fez multi tenant");
  assert.equal(normalize("Inglês, remoto!"), "ingles remoto");
});

test("toda pergunta canônica acha a própria resposta (PT e EN)", () => {
  for (const dict of [pt, en]) {
    for (const e of dict.ask) assert.equal(answerId(dict, e.question), e.id, e.question);
  }
});

const PT_CASES = [
  ["ja fez multitenant", "multi-tenant"],
  ["multi tenancy por subdomínio?", "multi-tenant"],
  ["onde ele trabalha atualmente", "hoje"],
  ["Em que empresa está agora?", "hoje"],
  ["mexe com IA?", "llm"],
  ["já trabalhou com inteligência artificial", "llm"],
  ["usa langchain?", "llm"],
  ["como entro em contato", "contato"],
  ["qual o email dele", "contato"],
  ["quero contratar", "contato"],
  ["o que e arquivio", "arquivio"],
  ["arquvio", "arquivio"], // typo
  ["quantos anos de carreira", "anos"],
  ["sabe docker e aws?", "aws"],
  ["fala ingles?", "local-idiomas"],
  ["trabalha remotamente?", "remoto"],
  ["deixou alguma query mais rápida?", "performance"],
  ["integração whatsapp", "whatsapp"],
  ["já pegou incidente crítico em produção", "pressao"],
  ["faz react?", "front"],
  ["quais tecnologias usa", "stack"],
  ["usa rag?", "llm"],
  ["tool calling?", "llm"],
  ["o que fez na allstacks", "allstacks"],
  ["processa csv?", "estoca"],
  ["trabalhou na estoca?", "estoca"],
  ["já usou step functions?", "aws"],
  ["integrou com a api da meta?", "whatsapp"],
  ["allstacks é remoto?", "remoto"],
  ["whatsapp", "contato"],
];

const EN_CASES = [
  ["multitenancy experience?", "multi-tenant"],
  ["what is he working on now", "hoje"],
  ["where does he work currently", "hoje"],
  ["does he do AI?", "llm"],
  ["generative ai with langchain", "llm"],
  ["how can I contact him", "contato"],
  ["his email please", "contato"],
  ["we are hiring", "contato"],
  ["tell me about Arquivio", "arquivio"],
  ["how many years of experience", "anos"],
  ["cloud and docker skills", "aws"],
  ["does he speak english", "local-idiomas"],
  ["can he work remote?", "remoto"],
  ["made slow queries faster?", "performance"],
  ["whatsapp integration", "whatsapp"],
  ["handled a production incident", "pressao"],
  ["frontend with react", "front"],
  ["which technologies", "stack"],
  ["do you use rag?", "llm"],
  ["tool calling?", "llm"],
  ["what did you do at allstacks", "allstacks"],
  ["do you process csv files?", "estoca"],
  ["did you work at estoca?", "estoca"],
  ["have you used step functions?", "aws"],
  ["meta api integration?", "whatsapp"],
  ["was allstacks remote?", "remoto"],
  ["whatsapp", "contato"],
];

for (const [lang, dict, cases] of [["pt", pt, PT_CASES], ["en", en, EN_CASES]]) {
  test(`variações e sinônimos acham a resposta certa (${lang})`, () => {
    const misses = cases
      .map(([q, id]) => [q, id, answerId(dict, q)])
      .filter(([, id, got]) => id !== got);
    assert.deepEqual(misses, []);
  });
}

test("'não sei' honesto: sem match devolve sugestões, nunca resposta inventada", () => {
  for (const [dict, q] of [
    [pt, "qual a cor favorita dele?"],
    [pt, "receita de bolo de cenoura"],
    [en, "what is his favorite movie"],
    [en, "asdfgh qwerty"],
    [pt, ""],
  ]) {
    const r = ask(q, dict.ask, dict.hero.ask.suggestions);
    assert.equal(r.kind, "none", q);
    assert.ok(r.suggestions.length >= 3 && r.suggestions.length <= 4, q);
    assert.equal(new Set(r.suggestions.map((s) => s.id)).size, r.suggestions.length);
  }
});

test("v4: keywords das empresas não roubam perguntas vizinhas (meta, redes, arquivos, formação, sozinho)", () => {
  for (const [dict, q] of [
    [pt, "qual sua meta?"],
    [pt, "qual o instagram dele?"],
    [pt, "facebook dele?"],
    [pt, "tem instagram?"],
    [pt, "como funciona a busca nos arquivos?"],
    [pt, "busca em arquivos"],
    [pt, "você é formado em engenharia de software?"],
    [en, "do you know meta programming?"],
    [en, "what's his instagram?"],
    [en, "search files"],
    [en, "do you have a degree in software engineering?"],
    [en, "were you the only developer?"],
  ]) {
    const got = answerId(dict, q);
    assert.ok(!["whatsapp", "estoca", "allstacks", "pressao"].includes(got), `${q} → ${got}`);
  }
  // "analisa arquivos com IA?" é pergunta de IA, não da Estoca.
  assert.equal(answerId(pt, "analisa arquivos com IA?"), "llm");
});

test("v4: respostas das empresas novas cabem em 30 palavras e 2 frases (PT e EN)", () => {
  for (const dict of [pt, en]) for (const id of ["allstacks", "estoca", "front", "whatsapp", "pressao"]) {
    const e = dict.ask.find((x) => x.id === id);
    assert.ok(e.answer.split(/\s+/).length <= 30, `${id}: ${e.answer}`);
    assert.ok((e.answer.match(/[.!?](\s|$)/g) ?? []).length <= 2, `${id}: ${e.answer}`);
  }
});

test("sem match, as sugestões padrão do hero entram", () => {
  const r = ask("receita de bolo", pt.ask, pt.hero.ask.suggestions);
  assert.equal(r.kind, "none");
  const qs = r.suggestions.map((s) => s.question);
  assert.deepEqual(qs, pt.hero.ask.suggestions);
});

test("rank ordena por pontuação e ignora zeros", () => {
  const ranked = rank("aws docker deploy", en.ask);
  assert.equal(ranked[0].entry.id, "aws");
  for (let i = 1; i < ranked.length; i++) assert.ok(ranked[i - 1].score >= ranked[i].score);
  assert.ok(ranked.every((m) => m.score > 0));
});

test("segment marca os termos da pergunta e preserva o texto", () => {
  const entry = pt.ask.find((e) => e.id === "multi-tenant");
  const r = ask("já fez multi-tenant por subdomínio?", pt.ask);
  assert.equal(r.kind, "answer");
  const segs = segment(entry.answer, r.terms);
  assert.equal(segs.map((s) => s.text).join(""), entry.answer);
  const hits = segs.filter((s) => s.hit).map((s) => normalize(s.text));
  assert.ok(hits.includes("multi tenant"), hits.join(","));
  assert.ok(hits.includes("subdominio"), hits.join(","));
  assert.ok(!hits.includes("ja"));
});

test("marca-texto cobre sinônimos (multitenancy → multi-tenant, IA → LLMs)", () => {
  const r = ask("já fez multitenancy?", pt.ask);
  assert.equal(r.kind, "answer");
  const hits = segment(r.entry.answer, r.terms).filter((s) => s.hit).map((s) => normalize(s.text));
  assert.ok(hits.includes("multi tenant"), hits.join(","));
  const r2 = ask("does he do AI?", en.ask);
  assert.equal(r2.kind, "answer");
  assert.ok(segment(r2.entry.answer, r2.terms).some((s) => s.hit));
});

// ---- Rodada 2 (revisões e4-codigo-r1 / e4-visual-r1) ----

test("F3: remuneração e dados pessoais → 'não sei' honesto, nunca resposta vizinha", () => {
  for (const [dict, q] of [
    [pt, "quanto ganha?"],
    [pt, "qual a pretensão salarial?"],
    [pt, "quanto ele cobra por hora"],
    [pt, "qual o salário dele"],
    [pt, "quantos anos ele tem de idade?"],
    [en, "what is his salary?"],
    [en, "how much does he earn"],
    [en, "how much does he make? compensation"],
  ]) {
    const r = ask(q, dict.ask, dict.hero.ask.suggestions);
    assert.equal(r.kind, "none", q);
    // Sugere as perguntas padrão do hero, não a entrada vizinha ("quanto tempo…").
    assert.deepEqual(r.suggestions.map((e) => e.question), dict.hero.ask.suggestions, q);
  }
});

test("F3: interrogativo sozinho não decide ('quanto'/'how much' sem assunto)", () => {
  assert.equal(ask("quanto?", pt.ask).kind, "none");
  assert.equal(ask("how much?", en.ask).kind, "none");
  // ...mas com assunto continua respondendo.
  assert.equal(answerId(pt, "quanto tempo de carreira?"), "anos");
  assert.equal(answerId(en, "how many years of experience"), "anos");
});

test("F4: pedir o endereço de um canal prioriza a entrada de contato", () => {
  for (const [dict, q] of [
    [pt, "qual é o whatsapp dele?"],
    [pt, "qual o número dele?"],
    [pt, "me passa o e-mail"],
    [pt, "qual o linkedin?"],
    [en, "what's his email?"],
    [en, "what is his phone number"],
    [en, "whatsapp number?"],
    [en, "where is his github"],
  ]) {
    assert.equal(answerId(dict, q), "contato", q);
  }
  // Integração com WhatsApp continua indo para a entrada de integração.
  assert.equal(answerId(pt, "já integrou com whatsapp?"), "whatsapp");
  assert.equal(answerId(pt, "integração whatsapp"), "whatsapp");
  assert.equal(answerId(en, "whatsapp api integration"), "whatsapp");
});

test("F6: marca-texto não leva a pontuação colada", () => {
  const r = ask("como falo com ele no whatsapp ou github", pt.ask);
  assert.equal(r.kind, "answer");
  const segs = segment(r.entry.answer, r.terms);
  assert.equal(segs.map((x) => x.text).join(""), r.entry.answer);
  const hits = segs.filter((x) => x.hit).map((x) => x.text);
  assert.ok(hits.length > 0);
  for (const h of hits) assert.match(h, /^[\p{L}\p{N}].*[\p{L}\p{N}%+]$|^[\p{L}\p{N}]$/u, h);
  const front = ask("faz react?", pt.ask);
  const fh = segment(front.entry.answer, front.terms).filter((x) => x.hit).map((x) => x.text);
  assert.ok(fh.includes("React"), fh.join("|"));
});

test("segment: índice de palavra para o streaming (12ms/palavra, não por pedaço)", () => {
  const segs = segment("Oi, (Django), mundo.", ["django"]);
  assert.equal(wordCount(segs), 3);
  assert.deepEqual(
    segs.filter((x) => x.hit).map((x) => [x.text, x.word]),
    [["Django", 1]],
  );
  assert.equal(wordCount([]), 0);
});

test("pergunta colada gigante não trava: corta em MAX_QUERY", () => {
  const huge = Array.from({ length: 200_000 }, (_, i) => `w${i}x`).join(" ");
  const t0 = performance.now();
  const r = ask(huge, pt.ask, pt.hero.ask.suggestions);
  assert.ok(performance.now() - t0 < 100, "lento demais");
  assert.equal(r.kind, "none");
  assert.ok(MAX_QUERY <= 200);
});

test("perguntas sobre as empresas do hero têm resposta (conteúdo da E2 + motor)", () => {
  for (const [dict, q] of [
    [pt, "o que ele fez na Estoca?"],
    [pt, "trabalhou na Wasion?"],
    [pt, "quais empresas ele já trabalhou?"],
    [en, "what did he do at Estoca?"],
    [en, "did he work at Wasion?"],
    [en, "which companies has he worked for?"],
    [en, "where does he live?"],
  ]) {
    assert.equal(ask(q, dict.ask, dict.hero.ask.suggestions).kind, "answer", q);
  }
  assert.equal(answerId(pt, "quais empresas ele já trabalhou?"), "empresas");
  assert.equal(answerId(en, "which companies has he worked for?"), "empresas");
});

// V12 r3: a REINO® (entrada `reino`) responde por empresa, produto e termos do ouro.
const OLD_NAME = ["Reino", "Capital"].join(" "); // nome antigo: ainda deve cair na entrada reino
const REINO_CASES = {
  pt: [["o que é open finance"], ["o que é o R.A.I.?"], ["o que você faz na reino?"], ["pgvector"], ["busca híbrida"], ["app financeiro"], [`você trabalha na ${OLD_NAME}?`], [OLD_NAME.toLowerCase()], ["R.A.I."], ["open finance"]],
  en: [["what is open finance"], ["what is R.A.I.?"], ["what do you do at reino?"], ["pgvector"], ["hybrid search"], ["financial app"], [`do you work at ${OLD_NAME}?`], [OLD_NAME.toLowerCase()], ["R.A.I."], ["open finance"]],
};
for (const [lang, dict] of [["pt", pt], ["en", en]]) {
  test(`reino: Open Finance, R.A.I., pgvector e a empresa caem na entrada reino (${lang})`, () => {
    const misses = REINO_CASES[lang].map(([q]) => [q, answerId(dict, q)]).filter(([, got]) => got !== "reino");
    assert.deepEqual(misses, []);
    const e = dict.ask.find((x) => x.id === "reino");
    assert.ok(e.answer.split(/\s+/).length <= 30);
    assert.ok(e.citations.some((c) => c.href === "#experiencia-reino"));
  });
}

// V12 r3: a caixa responde em 1ª pessoa, mas quem pergunta em 3ª pessoa também deveria cair em `quem`.
// "quem/ele/sobre/vitor/who/he/about/him" são stopwords (queryTerms() vazio); o motor tem um fallback
// só para a pergunta inteira ser isso (ABOUT_PERSON em engine.ts). Ver v12-estado.md, Rodada 3.
for (const [lang, dict, qs] of [
  ["pt", pt, ["quem é ele?", "sobre ele", "quem é o vitor"]],
  ["en", en, ["who is he", "about him", "who is vitor"]],
]) {
  test(`perguntas sobre a pessoa em 3ª pessoa caem em quem (${lang})`, () => {
    for (const q of qs) assert.equal(answerId(dict, q), "quem", q);
  });
}

test("fallback de 3ª pessoa não captura perguntas com assunto (ia-trabalho/llm seguem separados)", () => {
  for (const [dict, qs] of [[pt, ["quem é ele no trabalho com IA?", "ele trabalha com IA?"]], [en, ["who is he in AI work", "does he work with AI?"]]]) {
    for (const q of qs) assert.notEqual(answerId(dict, q), "quem", q);
  }
});

// Falso positivo: "capital" sozinho (capital da França, capital de giro) não é o nome antigo da empresa (REINO®).
test("capital solto não cai na entrada reino (PT e EN)", () => {
  for (const [dict, q] of [
    [pt, "qual a capital da França"],
    [pt, "capital de giro"],
    [en, "capital of france"],
    [en, "what is the capital of france"],
  ]) {
    assert.equal(answerId(dict, q), null, q);
  }
});

// "onde você trabalha hoje" já era respondida pela entrada `hoje` (que cita a Reino); não mudou.
test("onde trabalha hoje continua respondendo (entrada hoje)", () => {
  assert.equal(answerId(pt, "onde você trabalha hoje"), "hoje");
  assert.equal(answerId(en, "where do you work today"), "hoje");
});
