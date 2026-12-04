// Testes do motor da demo do Arquivio. Rodar: node --test components/demos/arquivio/engine.test.mjs
// (Node ≥ 23.6 remove os tipos dos .ts sozinho; usa os dados reais de content/demos/arquivio.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { askLibrary, displayTerm, highlight, queryConcepts, search, stem } from "./engine.ts";
import pt from "../../../content/demos/arquivio/pt.ts";
import en from "../../../content/demos/arquivio/en.ts";

const ids = (data, q, mode) => search(q, mode, data).results.map((r) => r.doc.id);

test("dados: 8 documentos, conceitos e citações válidos (PT e EN espelhados)", () => {
  for (const data of [pt, en]) {
    assert.equal(data.docs.length, 8);
    for (const doc of data.docs) {
      assert.ok(doc.passages.length >= 3 && doc.passages.length <= 5, doc.id);
      for (const p of doc.passages) for (const c of p.concepts) assert.ok(data.concepts[c], `${doc.id}: ${c}`);
    }
    for (const q of data.questions) {
      for (const [docId, i] of q.citations) {
        const doc = data.docs.find((d) => d.id === docId);
        assert.ok(doc && doc.passages[i], `${docId}#${i}`);
      }
    }
    assert.equal(data.ui.steps.length, 4);
  }
  assert.deepEqual(pt.docs.map((d) => d.id), en.docs.map((d) => d.id));
  assert.deepEqual(Object.keys(pt.concepts).sort(), Object.keys(en.concepts).sort());
});

test("roteiro: textual não acha, semântica acha (PT)", () => {
  assert.deepEqual(ids(pt, "quantos dias de descanso tenho?", "text"), []);
  assert.deepEqual(ids(pt, "quantos dias de descanso tenho?", "semantic"), ["ferias"]);
  assert.deepEqual(ids(pt, "posso trabalhar de casa?", "text"), []);
  assert.deepEqual(ids(pt, "posso trabalhar de casa?", "semantic"), ["remoto"]);
  assert.deepEqual(ids(pt, "reembolso do almoço", "text"), []);
  assert.equal(ids(pt, "reembolso do almoço", "semantic")[0], "reembolso");
  const r = search("reembolso do almoço", "semantic", pt).results[0];
  assert.equal(r.passages[0].index, 1, "trecho do limite por refeição vem primeiro");
});

test("roteiro: termo exato — textual acha 1, semântica amplia (PT e EN)", () => {
  for (const data of [pt, en]) {
    assert.deepEqual(ids(data, "LGPD", "text"), ["onboarding"]);
    const sem = ids(data, "LGPD", "semantic");
    assert.equal(sem[0], "onboarding");
    assert.ok(sem.includes("seguranca"));
    assert.equal(sem.length, 2);
  }
});

test("roteiro EN espelha o PT", () => {
  assert.deepEqual(ids(en, "how many days off do I get?", "text"), []);
  assert.deepEqual(ids(en, "how many days off do I get?", "semantic"), ["ferias"]);
  assert.deepEqual(ids(en, "can I work from home?", "text"), []);
  assert.deepEqual(ids(en, "can I work from home?", "semantic"), ["remoto"]);
  assert.deepEqual(ids(en, "lunch refund", "text"), []);
  assert.equal(ids(en, "lunch refund", "semantic")[0], "reembolso");
});

test("textual acha palavra exata e exige todos os termos", () => {
  assert.deepEqual(ids(pt, "multa contrato", "text"), ["contrato"]);
  assert.deepEqual(ids(pt, "multa barco", "text"), []);
  assert.deepEqual(ids(pt, "IPCA", "text"), ["contrato"]);
  assert.deepEqual(ids(pt, "", "text"), []);
  assert.deepEqual(ids(pt, "   ?!  ", "semantic"), []);
});

test("conceitos explicam a aproximação; radical liga variações", () => {
  assert.deepEqual(
    queryConcepts("descansar", pt).map((c) => c.concept),
    ["ferias"],
  );
  assert.equal(stem("descanso"), stem("descansar"));
  assert.notEqual(stem("contrato"), stem("contratacao"));
  assert.deepEqual(queryConcepts("contratação", pt).map((c) => c.concept), ["contratacao"]);
});

test("marca-texto: textual marca o termo, semântica marca o sinônimo", () => {
  const text = pt.docs[0].passages[0].text;
  const sem = search("descanso", "semantic", pt);
  const marked = highlight(text, sem, pt).filter((m) => m.hit).map((m) => m.text.trim());
  assert.ok(marked.some((w) => w.startsWith("férias")), marked.join("|"));
  const txt = search("cooperado", "text", pt);
  const tMarked = highlight(text, txt, pt).filter((m) => m.hit).map((m) => m.text.trim());
  assert.deepEqual(tMarked, ["cooperado"]);
  assert.equal(highlight(text, sem, pt).map((m) => m.text).join(""), text, "texto preservado");
});

test("perguntar: sugeridas são pré-escritas; livre compõe; sem match vira direção", () => {
  for (const data of [pt, en]) {
    for (const q of data.questions) assert.equal(askLibrary(q.question, data).kind, "prewritten");
  }
  const free = askLibrary("como funciona o reembolso de viagem?", pt);
  assert.equal(free.kind, "composed");
  assert.equal(free.citations[0][0], "reembolso");
  assert.equal(askLibrary("qual a capital da França?", pt).kind, "none");
  assert.equal(askLibrary("", pt).kind, "none");
});

const bestText = (data, q) => {
  const r = search(q, "semantic", data).results[0];
  return r.doc.passages[r.passages[0].index].text;
};

test("o 1º trecho semântico responde a pergunta (conceito principal pesa)", () => {
  assert.match(bestText(pt, "quantos dias de descanso tenho?"), /30 dias corridos/);
  assert.match(bestText(en, "how many days off do I get?"), /30 calendar days/);
  assert.match(bestText(pt, "posso trabalhar de casa?"), /regime híbrido/);
  assert.match(bestText(en, "can I work from home?"), /hybrid setup/);
});

test("termos exibidos como digitados (acento e caixa)", () => {
  assert.equal(displayTerm("reembolso do almoço", "almoco"), "almoço");
  assert.equal(displayTerm("LGPD", "lgpd"), "LGPD");
  assert.equal(displayTerm("Home Office já", "home office"), "Home Office");
  assert.equal(displayTerm("x", "y"), "y");
});
