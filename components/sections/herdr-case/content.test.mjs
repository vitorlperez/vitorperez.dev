// Texto do case Herdr (/[lang]/herdr) e do resumo da home em PT e EN. Esteira v5-A1.
// Rodar: node --test components/sections/herdr-case/content.test.mjs
// (Node ≥ 23.6 remove os tipos dos .ts sozinho.) Fica aqui porque o `npm test` só varre lib/** e components/**.
import { test } from "node:test";
import assert from "node:assert/strict";
import ptPage from "../../../content/site/pt/herdr.ts";
import enPage from "../../../content/site/en/herdr.ts";
import pt from "../../../content/site/pt/index.ts";
import en from "../../../content/site/en/index.ts";

const TERMS = {
  pt: ["Esteiras", "Conversa limpa", "Interface enxuta", "Visualizador em abas"],
  en: ["Lanes", "Clean chat", "Lean interface", "Tabbed viewer"],
};
const pages = { pt: ptPage, en: enPage };
const dicts = { pt, en };
const DATE = "2026-12-13";

/** Folhas de texto com o caminho; `skip` recebe o caminho e devolve true para ignorar. */
function leaves(v, skip = () => false, base = "") {
  if (typeof v === "string") return skip(base) ? [] : [[base, v]];
  if (typeof v === "number") return [];
  if (Array.isArray(v)) return v.flatMap((x, i) => leaves(x, skip, `${base}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => leaves(x, skip, base ? `${base}.${k}` : k));
  return [];
}
function paths(v, base = "") {
  if (Array.isArray(v)) return v.flatMap((x, i) => paths(x, `${base}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => paths(x, base ? `${base}.${k}` : k));
  return [base];
}
/** Texto visível para a contagem de palavras: sem o prompt, os alts, os href, os ids e os rótulos da tabela. */
const notCounted = (p) =>
  p === "setup.prompt.text" || /(\.alt|\.href|\.id|\.name|\.model|\.skills\[\d+\])$/.test(p) || /\.alt\b/.test(p) ||
  /^(practice\.shots|practice\.beforeAfter\.(desktop|mobile)|harnesses\.head|harnesses\.rows\[\d+\]\.aspect|harnesses\.caption|meta|toc|setup\.roles\.list|flow\.(nodes|edges|steps|figureLabel))/.test(p) ||
  /^[a-z]+\.id$/.test(p);
const words = (page) => leaves(page, notCounted).reduce((n, [, s]) => n + s.split(/\s+/).filter(Boolean).length, 0);

const FORBIDDEN = /ReinoHub|Reino Capital|reinocapital|\/Users\/|@reino|desligad|cobran|blindagem|clientes|e-mail corporativo|disabled|turned off|billing|hardening|corporate e-?mail|\d+ (clients|customers)|US\$\s?\d|\d+M tok/i;
const AUTHORSHIP_WRONG = /criei o herdr|meu fork|built herdr|i created herdr|my fork of herdr/i;
const near = (text, a, b, span = 80) => new RegExp(`${a}[\\s\\S]{0,${span}}${b}|${b}[\\s\\S]{0,${span}}${a}`).test(text);

for (const [lang, page] of Object.entries(pages)) {
  const d = dicts[lang];

  test(`${lang}: nota de autoria no topo, dizendo que o Herdr é de terceiros e que não foi alterado`, () => {
    const t = page.authorship.text;
    assert.match(t, lang === "pt" ? /terceiros/ : /third-party/);
    assert.match(t, lang === "pt" ? /Não clonei nem alterei/ : /did not clone or change/);
    assert.ok(page.authorship.label.trim());
    assert.match(t, /vibe/);
    assert.doesNotMatch(t, /layouts e temas|JSON layouts/);
    assert.doesNotMatch(leaves(page).map(([, s]) => s).join("\n"), AUTHORSHIP_WRONG);
  });

  test(`${lang}: a data ${DATE} está no topo e no bloco de números`, () => {
    assert.ok(page.dataline.asOf.includes(DATE));
    assert.ok(page.numbers.asOf.includes(DATE));
    assert.ok(page.harnesses.caption.includes(DATE));
  });

  test(`${lang}: nenhuma palavra proibida na página nem no resumo da home`, () => {
    const all = leaves(page, (p) => /(^|\.)(id|model|href)$|\.skills\[\d+\]$/.test(p.replace(/\[\d+\]$/, "")));
    assert.deepEqual(all.filter(([, s]) => FORBIDDEN.test(s)), []);
    assert.deepEqual(leaves(d.workflow.caseTeaser).filter(([, s]) => FORBIDDEN.test(s)), []);
  });

  test(`${lang}: sem placeholder`, () => {
    for (const [p, s] of leaves(page)) {
      assert.ok(s.trim(), `${p} vazio`);
      assert.doesNotMatch(s, /lorem|xxx/i, p);
      assert.doesNotMatch(s, /\bTODO\b|\bTBD\b|\[TO CONFIRM\]/, p);
    }
  });

  test(`${lang}: 13, 21 e 8 aparecem com o nome do harness ao lado`, () => {
    const { head, rows, footnote } = page.harnesses;
    const roles = rows.find((r) => r.aspect === (lang === "pt" ? "Papéis" : "Roles"));
    assert.match(head.space, lang === "pt" ? /Space do Herdr/ : /Herdr Space/);
    assert.match(head.platform, /REINO® Platform/);
    assert.match(roles.space, /^13\b/);
    assert.match(roles.platform, /^21\b/);
    assert.match(page.built.items[0].detail, /\b13\b/);
    assert.match(footnote, /herdr-harness/);
    assert.match(footnote, /\b8 (papéis|roles)/);
    assert.match(page.numbers.space.title, lang === "pt" ? /Space do Herdr/ : /Herdr Space/);
    assert.ok(page.numbers.platform.items.some((i) => i.value === "21" && /REINO® Platform|configured|configurados/.test(i.label)));
    assert.equal(page.numbers.platform.title, "REINO® Platform");
    // resumo da home: 13 e 21 com o nome de cada configuração
    const [a, b] = d.workflow.caseTeaser.facts;
    assert.equal(a.value, "13");
    assert.equal(b.value, "21");
    assert.match(b.label, /REINO® Platform/);
    assert.match(a.label, /Herdr/);
  });

  test(`${lang}: REINO® sempre com ®, e o R.A.I. só como o assistente de IA da REINO®`, () => {
    const all = leaves(page).map(([, s]) => s);
    for (const s of all) assert.doesNotMatch(s, /REINO(?!®)(?!-)/, s);
    for (const s of all.filter((x) => /R\.A\.I\./.test(x))) {
      assert.match(s, lang === "pt" ? /assistente de IA/ : /AI assistant/);
      assert.match(s, /REINO®/);
    }
  });

  test(`${lang}: fluxo com 9 arestas e 9 passos, todas as pontas declaradas`, () => {
    const { nodes, edges, steps } = page.flow;
    assert.equal(edges.length, 9);
    assert.equal(steps.length, 9);
    for (const e of edges) {
      assert.ok(nodes[e.from], e.from);
      assert.ok(nodes[e.to], e.to);
    }
  });

  test(`${lang}: os itens do sumário apontam para blocos que existem`, () => {
    const ids = new Set([
      page.problem.id, page.flow.id, page.built.id, page.harnesses.id, page.numbers.id,
      page.learned.id, page.state.id, page.stack.id, page.practice.id, page.setup.id,
    ]);
    assert.equal(ids.size, 10, "ids repetidos");
    assert.deepEqual(page.toc.items.map((i) => i.id), [...ids]);
  });

  test(`${lang}: tabela de harnesses — cada linha é "igual" ou traz as duas colunas`, () => {
    for (const r of page.harnesses.rows) {
      if (r.same) assert.ok(!r.space && !r.platform, r.aspect);
      else assert.ok(r.space && r.platform, r.aspect);
    }
    assert.ok(page.harnesses.rows.some((r) => r.same));
    assert.equal(page.harnesses.rows.filter((r) => r.same).length, 6);
  });

  test(`${lang}: números esperados (escada de testes e totais)`, () => {
    assert.deepEqual(page.numbers.space.tests.steps, [144, 173, 197, 224, 279, 323]);
    const v = page.numbers.space.items.map((i) => i.value);
    for (const x of ["222", "32", "97%", "53k → 42k", "197 → 20"]) assert.ok(v.includes(x), x);
    const p = page.numbers.platform.items.map((i) => i.value);
    assert.deepEqual(p, ["3", "21"]);
    // decisão 12: números de andamento da Platform não aparecem mais
    const txt = JSON.stringify(page.numbers.platform);
    assert.ok(!/\b20\b|\b13\b|7 (abertas|open)|encerradas|closed|\b4 (das|of)\b/.test(txt), "andamento da Platform virou texto");
  });

  test(`${lang}: skills piloto, test swarm e revisão são minhas; as outras, de terceiros`, () => {
    assert.match(page.setup.roles.note, lang === "pt" ? /piloto, test swarm e revisão são minhas/ : /pilot, test swarm and review skills are mine/);
    assert.equal(page.setup.roles.list.length, 8);
    assert.doesNotMatch(leaves(page).map(([, s]) => s).join("\n"), /3 mil linhas|3,000 lines|3k lines/);
  });

  test(`${lang}: o prompt literal mantém o repositório e o Herdr oficial; "Na prática" com 3 rodadas e links reais`, () => {
    assert.match(page.setup.prompt.text, /github\.com\/vitorlperez\/herdr-harness/);
    assert.match(page.setup.prompt.text, /herdr\.dev/);
    assert.equal(page.practice.review.rounds.length, 3);
    assert.ok(page.practice.lead.trim());
    for (const l of [...page.dataline.links, ...page.setup.links]) assert.match(l.href, /^https:\/\//);
  });

  test(`${lang}: os 4 prints ancoram nos itens certos do bloco "O que construí"`, () => {
    // built.shots.{esteira, esteiraPlano} → Esteiras; conversa → Conversa limpa; visualizador → Visualizador em abas.
    assert.deepEqual(page.built.items.slice(3, 7).map((i) => i.term), TERMS[lang]);
    assert.deepEqual(Object.keys(page.built.shots), ["conversa", "esteira", "esteiraPlano", "visualizador"]);
    assert.doesNotMatch(page.built.shots.esteira.alt, lang === "pt" ? /coloridas/ : /colored/, "o print mostra barras cinza");
  });

  test(`${lang}: o hh aparece no case e o prompt literal vem do repositório herdr-harness`, () => {
    assert.match(page.authorship.text, /`hh`/);
    assert.match(page.flow.after, /`hh done`/);
    assert.match(page.setup.prompt.text, /\bhh\b/);
    assert.match(page.setup.prompt.text, /github\.com\/vitorlperez\/herdr-harness/);
  });

  test(`${lang}: o resumo da home é obrigatório e aponta para os 3 números`, () => {
    assert.equal(d.workflow.caseTeaser.facts.length, 3);
    for (const k of ["how", "method", "setup", "herdrCase"]) assert.equal(d.workflow[k], undefined, k);
  });

  test(`${lang}: resumo da home com 3 números datados e os dois rótulos de link`, () => {
    const t = d.workflow.caseTeaser;
    assert.equal(t.facts.length, 3);
    for (const f of t.facts) assert.equal(f.asOf, DATE);
    assert.ok(t.body.includes(DATE));
    assert.ok(t.readLabel.trim() && t.setupLabel.trim());
  });

  test(`${lang}: no máximo 1.700 palavras visíveis (+10%)`, () => {
    const n = words(page);
    console.log(`${lang}: ${n} palavras visíveis`);
    assert.ok(n <= 1700 * 1.1, `${n} palavras`);
    assert.ok(n >= 900, `${n} palavras: texto curto demais`);
  });
}

test("chaves novas (prints e trilhos): mesma forma PT×EN, etapas coerentes com o perfil", () => {
  for (const key of ["built.crewLink", "built.shots", "harnesses.rails"]) {
    const sel = (o) => key.split(".").reduce((x, k) => x[k], o);
    assert.deepEqual(paths(sel(enPage)), paths(sel(ptPage)), key);
  }
  for (const page of [ptPage, enPage]) {
    const { shots } = page.built;
    assert.deepEqual(Object.keys(shots), ["conversa", "esteira", "esteiraPlano", "visualizador"]);
    for (const s of Object.values(shots)) assert.ok(s.alt.trim() && s.caption.trim());
    const { space, platform } = page.harnesses.rails;
    assert.equal(space.stages.length, 6);
    assert.equal(platform.stages.length, 7);
    assert.equal(space.stages.filter((x) => x.human).length, 0);
    assert.equal(platform.stages.findIndex((x) => x.human), 5, "teste humano entre testar e pronto para PR");
    assert.equal(space.stages.findIndex((x) => x.lock), 1);
    assert.equal(platform.stages.findIndex((x) => x.lock), 1);
    assert.ok(page.harnesses.rails.lock.trim());
    assert.match(platform.name, /REINO® Platform/);
  }
  assert.deepEqual(ptPage.harnesses.rails.space.stages.map((x) => !!x.lock), enPage.harnesses.rails.space.stages.map((x) => !!x.lock));
});

test("PT e EN têm a mesma forma (chaves e tamanhos de lista)", () => {
  assert.deepEqual(paths(enPage), paths(ptPage));
  assert.deepEqual(paths(en.workflow.caseTeaser), paths(pt.workflow.caseTeaser));
});

test("EN dentro de ±10% das palavras do PT", () => {
  const p = words(ptPage), e = words(enPage);
  assert.ok(Math.abs(e - p) / p <= 0.1, `PT ${p} × EN ${e}`);
});
