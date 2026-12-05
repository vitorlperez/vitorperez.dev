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
 * Texto que a pessoa lê na seção, sem o que a direção isenta (direcao-v3-herdr.md §2): o prompt
 * literal (setup.prompt.text), os ids/modelos/skills dos papéis (nomes reais, em mono, dentro de
 * "Ver os 8 papéis") e os href.
 */
function readable(workflow) {
  const out = [];
  const walk = (v, path) => {
    if (typeof v === "string") {
      if (path === "setup.prompt.text" || path.endsWith(".href")) return;
      if (/^how\.roles\.list\[\d+\]\.(id|model|skills\[\d+\])$/.test(path)) return;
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

  test(`${lang}: "hh" aparece no máximo 2 vezes no texto visível, a 1ª já explicada`, () => {
    const texts = readable(d.workflow);
    const count = texts.reduce((n, [, s]) => n + (s.match(/\bhh\b/g)?.length ?? 0), 0);
    assert.ok(count <= 2, `"hh" ${count} vezes`);
    const first = texts.find(([, s]) => /\bhh\b/.test(s));
    assert.ok(first && first[0] === "how.body[0]", `1ª menção em ${first?.[0]}, não em how.body[0]`);
  });
}

test("PT e EN têm a mesma forma em workflow (mesmas chaves e tamanhos de lista)", () => {
  assert.deepEqual(paths(en.workflow), paths(pt.workflow));
});

test("o prompt literal não perde o repositório nem o Herdr oficial", () => {
  for (const d of [pt, en]) {
    assert.match(d.workflow.setup.prompt.text, /github\.com\/vitorlperez\/herdr-harness/);
    assert.match(d.workflow.setup.prompt.text, /herdr\.dev/);
  }
});
