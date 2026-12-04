// Testes do motor da caixa "Pergunte ao arquivo". Rodar: node --test lib/ask/
// (Node ≥ 23.6 remove os tipos dos .ts sozinho; o conteúdo real de content/site é usado.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { ask, normalize, rank, segment } from "./engine.ts";
import pt from "../../content/site/pt/index.ts";
import en from "../../content/site/en/index.ts";

const answerId = (dict, q) => {
  const r = ask(q, dict.ask, dict.hero.ask.suggestions);
  return r.kind === "answer" ? r.entry.id : null;
};

test("conteúdo tem 13 entradas e as sugestões casam com perguntas canônicas", () => {
  for (const dict of [pt, en]) {
    assert.equal(dict.ask.length, 13);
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
  ["fala ingles?", "remoto-ingles"],
  ["trabalha remotamente?", "remoto-ingles"],
  ["deixou alguma query mais rápida?", "performance"],
  ["integração whatsapp", "whatsapp"],
  ["já pegou incidente crítico em produção", "pressao"],
  ["faz react?", "front"],
  ["quais tecnologias usa", "stack"],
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
  ["does he speak english", "remoto-ingles"],
  ["can he work remote?", "remoto-ingles"],
  ["made slow queries faster?", "performance"],
  ["whatsapp integration", "whatsapp"],
  ["handled a production incident", "pressao"],
  ["frontend with react", "front"],
  ["which technologies", "stack"],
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
