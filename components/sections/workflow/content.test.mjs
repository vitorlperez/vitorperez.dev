// Conteúdo da seção #fluxo (v3 do Herdr) em PT e EN. Rodar: node --test components/sections/workflow/content.test.mjs
// (Node ≥ 23.6 remove os tipos dos .ts sozinho; usa os valores reais de content/site.)
// Fica aqui, e não em content/, porque o `npm test` só varre lib/** e components/**.
import { test } from "node:test";
import assert from "node:assert/strict";
import pt from "../../../content/site/pt/index.ts";
import en from "../../../content/site/en/index.ts";

const dicts = { pt, en };

/** Caminhos de todas as folhas (arrays entram com o índice), para comparar a forma PT × EN. */
function paths(v, base = "") {
  if (Array.isArray(v)) return v.flatMap((x, i) => paths(x, `${base}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => paths(x, base ? `${base}.${k}` : k));
  return [base];
}

/**
 * Texto que a pessoa lê na seção (a home só traz o diagrama, o resumo do case e os Bastidores;
 * o case completo, o prompt e os papéis moraram em /[lang]/herdr desde a v5), sem os href.
 */
function readable(workflow) {
  const out = [];
  const walk = (v, path) => {
    if (typeof v === "string") {
      if (path.endsWith(".href")) return;
      out.push([path, v]);
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(workflow, "");
  return out;
}

for (const [lang, d] of Object.entries(dicts)) {
  test(`${lang}: o diagrama tem exatamente 7 capítulos, com termo e frase`, () => {
    const { steps } = d.workflow.flow;
    assert.equal(steps.length, 7);
    for (const st of steps) {
      assert.ok(st.term.trim(), "termo vazio");
      assert.ok(st.text.trim(), "frase vazia");
    }
    assert.equal(new Set(steps.map((s) => s.term)).size, 7, "termos repetidos (são a key da lista)");
  });

  test(`${lang}: sem jargão no texto visível de #fluxo (A3)`, () => {
    // Case-sensitive só para "Space" (o Space do Herdr); "space" comum não conta.
    const jargon = /\b(harness|workers?|esteiras?|lanes?|runtime|worktrees?|sha256|fork|path:linha|exit code)\b/i;
    const hits = readable(d.workflow).filter(([, s]) => jargon.test(s) || /\bSpaces?\b/.test(s));
    assert.deepEqual(hits, []);
  });
}

test("PT e EN têm a mesma forma em workflow (mesmas chaves e tamanhos de lista)", () => {
  assert.deepEqual(paths(en.workflow), paths(pt.workflow));
});
