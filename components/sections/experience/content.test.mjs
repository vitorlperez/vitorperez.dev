// Conteúdo da experiência (v4): faixas estimadas sempre em par e paridade PT/EN.
// Rodar: node --test components/sections/experience/content.test.mjs (usa o conteúdo real de content/site).
import { test } from "node:test";
import assert from "node:assert/strict";
import pt from "../../../content/site/pt/index.ts";
import en from "../../../content/site/en/index.ts";

/** Todos os textos do dicionário, menos as faixas (que são a fonte) e os metrics (números de terceiros). */
function texts(node, out = []) {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((n) => texts(n, out));
  else if (node && typeof node === "object")
    for (const [k, v] of Object.entries(node)) if (k !== "estimate" && k !== "metrics") texts(v, out);
  return out;
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

for (const [lang, dict, joiner] of [["pt", pt, "a"], ["en", en, "to"]]) {
  test(`faixas estimadas aparecem sempre em par, nunca só o teto (${lang})`, () => {
    const ests = dict.experience.entries.filter((x) => x.estimate).map((x) => [x.id, x.estimate]);
    const num = (v) => `(?<![\\d.,])${esc(v)}(?![\\d%]|[.,]\\d)`;
    const pairRe = ([, { min, max }]) => new RegExp(`${num(min)} ${joiner} ${num(max)}`, "g");
    let rest = texts(dict);
    for (const est of ests) {
      const n = rest.reduce((acc, t) => acc + (t.match(pairRe(est)) ?? []).length, 0);
      assert.ok(n >= 1, `${est[0]}: "${est[1].min} ${joiner} ${est[1].max}" não aparece em texto nenhum`);
    }
    // Tirados os pares, nenhum teto pode sobrar sozinho ("1.000 CSVs", "200 usuários").
    rest = rest.map((t) => ests.reduce((acc, est) => acc.replace(pairRe(est), ""), t));
    for (const [id, { max }] of ests) {
      const lone = rest.filter((t) => new RegExp(num(max)).test(t));
      assert.deepEqual(lone, [], `${id}: "${max}" aparece sem o mínimo`);
    }
  });
}

test("CSV da Estoca é capacidade, não volume processado (PT e EN, [T])", () => {
  for (const [dict, word] of [[pt, /capacidade/], [en, /\b(able to handle|capacity)\b/]]) {
    const all = texts(dict).filter((t) => /CSV/.test(t) && /1[.,]000/.test(t));
    assert.ok(all.length >= 3);
    for (const t of all) assert.match(t, word, t);
    assert.match(dict.experience.entries.find((e) => e.id === "estoca").estimate.label, word);
  }
});

test("PT e EN: mesmas faixas (min/max) e mesmas especialidades por área", () => {
  const norm = (v) => v.replace(/[.,]/g, "");
  const ranges = (d) => d.experience.entries.map((e) => e.estimate && [e.id, norm(e.estimate.min), norm(e.estimate.max)]);
  assert.deepEqual(ranges(pt), ranges(en));
  for (const d of [pt, en]) for (const e of d.experience.entries.filter((x) => x.estimate)) {
    assert.ok(e.estimate.label.split(/\s+/).length <= 8, e.estimate.label);
  }
  assert.equal(pt.experience.skills.groups.length, en.experience.skills.groups.length);
  pt.experience.skills.groups.forEach((g, i) => {
    assert.equal(g.items.length, en.experience.skills.groups[i].items.length, g.area);
  });
  // Quantos itens viram link de filtro (iguais a um chip de stack) também batem por área.
  const linked = (d) => {
    const techs = new Set(d.experience.entries.flatMap((e) => e.stack));
    return d.experience.skills.groups.map((g) => g.items.filter((t) => techs.has(t)).length);
  };
  assert.deepEqual(linked(pt), linked(en));
});

test("Incidentes da Estoca: sempre o par 25%–50%, nunca só um extremo (PT e EN)", () => {
  for (const [dict, pair] of [[pt, "25% a 50%"], [en, "25% to 50%"]]) {
    const all = texts(dict).filter((t) => /\b(25|50)%/.test(t));
    const withPair = all.filter((t) => t.includes(pair));
    assert.ok(withPair.length >= 2, `"${pair}" deveria aparecer na linha e no ask`);
    for (const t of all) assert.doesNotMatch(t.split(pair).join(""), /\b(25|50)%/, t);
  }
});
