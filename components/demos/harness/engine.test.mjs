// Testes do motor da demo "Bastidores". Rodar: node --test components/demos/harness/engine.test.mjs
// (Node ≥ 23.6 remove os tipos dos .ts sozinho). O alias "@/…" do tsconfig é resolvido por um hook
// de módulo síncrono, para testar o engine.ts como o Next o usa (com o registro real).
import { registerHooks } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const ROOT = new URL("../../../", import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) return next(new URL(`${specifier.slice(2)}.ts`, ROOT).href, context);
    if (specifier.startsWith("./") && context.parentURL?.includes("/content/demos/harness/") && !specifier.endsWith(".ts"))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});

const { summarize, rejectedCount, laneEvents, pips, laneRejected, headCommit, rowLines, trailRem, fill, LANES } = await import("./engine.ts");
const { events, DEFAULT_LANE, REPO_URL } = await import("../../../content/demos/harness/events.ts");
const { copy: pt } = await import("../../../content/demos/harness/pt.ts");
const { copy: en } = await import("../../../content/demos/harness/en.ts");

test("contagens do §3: 10 esteiras, 26 commits (11 feat, 15 fix), 24 revisões, 7 reprovadas", () => {
  assert.deepEqual(summarize(), {
    lanes: 10,
    commits: 26,
    feat: 11,
    fix: 15,
    reviews: 24,
    rejected: 7,
    approved: 13,
    withNotes: 2,
    findings: 2,
  });
  assert.equal(rejectedCount(), 7);
});

test("events em ordem: esteiras contíguas de E1 a E10 e commits em ordem de data dentro de cada uma", () => {
  const order = [];
  for (const e of events) if (order.at(-1) !== e.lane) order.push(e.lane);
  assert.deepEqual(order, [...LANES]);
  for (const lane of LANES) {
    const ts = laneEvents(lane).flatMap((e) => (e.kind === "commit" ? [Date.parse(e.at)] : []));
    assert.deepEqual(ts, [...ts].sort((a, b) => a - b), lane);
  }
});

test("trilhas com até 8 eventos; E2 tem 8 e E4 tem 5 (padrão)", () => {
  for (const lane of LANES) assert.ok(laneEvents(lane).length <= 8, lane);
  assert.equal(laneEvents("e2").length, 8);
  assert.equal(DEFAULT_LANE, "e4");
  assert.equal(laneEvents("e4").length, 5);
  assert.equal(laneRejected("e4"), 2);
});

test("pips por esteira (ordem das revisões)", () => {
  assert.deepEqual(pips("e1"), ["reprovado", "aprovado", "aprovado"]);
  assert.deepEqual(pips("e4"), ["reprovado", "reprovado", "aprovado"]);
  assert.deepEqual(pips("e9"), ["achados", "achados", "aprovado", "aprovado"]);
  assert.deepEqual(pips("e10"), ["aprovado", "aprovado"]);
});

test("E9 nunca aparece como REPROVADO", () => {
  assert.ok(!pips("e9").includes("reprovado"));
});

test("cabeçalho: registro real até 09c1dea; sem URL do repo, hashes sem link", () => {
  assert.equal(headCommit(), "09c1dea");
  assert.equal(REPO_URL, null);
});

/*
 * Fontes externas (.git e docs/, que ainda não está commitado). Sem elas o teste NÃO fica verde em
 * silêncio: vira um SKIP com o motivo no relatório do node --test, e com HARNESS_STRICT=1 (ou CI)
 * vira falha.
 */
const STRICT = Boolean(process.env.HARNESS_STRICT || process.env.CI);
function needs(path, what) {
  if (existsSync(new URL(path, ROOT))) return {};
  const msg = `${path} ausente: ${what} NÃO conferido(s)`;
  if (STRICT) return { missing: msg };
  return { skip: msg };
}
function guard(opts, fn) {
  return () => {
    if (opts.missing) assert.fail(opts.missing);
    return fn();
  };
}

const gitOpts = needs(".git", "hashes, datas, tipos e esteiras dos commits contra o git log");
test("hashes e datas batem com o git log", gitOpts, guard(gitOpts, () => {
  for (const e of events) {
    if (e.kind !== "commit") continue;
    const out = execFileSync("git", ["log", "-1", "--format=%h|%cI|%s", e.hash], { cwd: ROOT }).toString().trim();
    const [hash, at, subject] = out.split("|");
    assert.equal(hash, e.hash);
    assert.equal(at, e.at, e.hash);
    assert.ok(subject.startsWith(`${e.type}(`), `${e.hash} é ${e.type}`);
    assert.match(subject, new RegExp(`^${e.type}\\(${e.lane}[-)]`), `${e.hash} é da esteira ${e.lane}`);
  }
}));

/** Veredito lido da linha citada do relatório, sem olhar o evento (REPROVADO contém "PROVADO", não "APROVADO"). */
function verdictOf(line) {
  const t = line.toUpperCase();
  if (/REPROVADO/.test(t)) return "reprovado";
  if (/APROVADO \(?COM RESSALVAS/.test(t)) return "aprovado-ressalvas";
  if (/APROVADO/.test(t)) return "aprovado";
  if (/CORRIGIDO/.test(t)) return "achados";
  return null;
}

const qaOpts = needs("docs/pesquisa/qa", "as 24 fontes arquivo:linha e os vereditos");
test("cada fonte existe em docs/pesquisa/qa e o veredito da linha é o do evento (13 aprovados, 2 ressalvas, 2 achados, 7 reprovados)", qaOpts, guard(qaOpts, () => {
  const tally = { aprovado: 0, "aprovado-ressalvas": 0, achados: 0, reprovado: 0 };
  for (const e of events) {
    if (e.kind !== "review") continue;
    const [file, line] = e.source.split(":");
    const text = readFileSync(new URL(`docs/pesquisa/qa/${file}`, ROOT), "utf8").split("\n")[Number(line) - 1] ?? "";
    const v = verdictOf(text);
    assert.equal(v, e.verdict, `${e.source}: "${text.slice(0, 80)}"`);
    tally[v]++;
  }
  assert.deepEqual(tally, { aprovado: 13, "aprovado-ressalvas": 2, achados: 2, reprovado: 7 });
}));

test("classificador de veredito distingue as 4 classes", () => {
  assert.equal(verdictOf("# Revisão visual — E7 (7942e3f): APROVADO (com ressalvas)"), "aprovado-ressalvas");
  assert.equal(verdictOf("**VEREDITO: APROVADO COM RESSALVAS** (0 críticos)"), "aprovado-ressalvas");
  assert.equal(verdictOf("# Veredito: APROVADO (E1 scaffold)"), "aprovado");
  assert.equal(verdictOf("**Veredito: REPROVADO.** A base é boa."), "reprovado");
  assert.equal(verdictOf("- F1 (média), pop do horário morto: CORRIGIDO."), "achados");
});

/** Motivos PT: cópia literal da coluna "Motivo a exibir (PT)" da tabela §3 (fonte do evento → motivo). */
const REASONS_PT = {
  "e1-codigo.md:5": "Framer no caminho inicial e fonte latin-ext a mais; First Load de 151,6 KB gz",
  "e2-fatos-r1.md:5": "5 erros de fato, como 'LLMs há 5+ anos' e 'primeiro emprego'",
  "e4-codigo-r1.md:7": "sublinhado da citação preso após 2 cliques; intro trava no StrictMode",
  "e4-visual-r1.md:7": "resposta errada confiante e anel de foco gigante",
  "e5-visual-r1.md:5": "foco perdido ao fechar documento; fallback de 1 linha; contraste 4,00:1",
  "e5-codigo-r1.md:7": "demo baixava 63,7 KB gz contra a meta de 40",
  "e6-visual-r1.md:5": "citação do hero aterrissa errado na rolagem suave",
  "e7-revisao-r1.md:5": "réplica no First Load: +4,6 KiB para todo visitante",
  "e8-revisao-r1.md:5": "a janela salta 29–80 px entre perguntas",
  "e9-codigo.md:8": "faixa vazia de 37 px; JSON com 2 px de rolagem",
  "e9-visual.md:10": "o 'pop' do horário não aparecia",
};

test("pt.ts: motivos idênticos ao snapshot da tabela §3 (roda sempre, mesmo sem docs/)", () => {
  assert.deepEqual(pt.reasons, REASONS_PT);
});

const tableOpts = needs("docs/pesquisa/direcao-ia-curiosidades.md", "o snapshot dos motivos contra a tabela §3");
test("snapshot dos motivos = coluna de motivos da tabela §3, na ordem das revisões não aprovadas de cada esteira", tableOpts, guard(tableOpts, () => {
  const md = readFileSync(new URL("docs/pesquisa/direcao-ia-curiosidades.md", ROOT), "utf8");
  const rows = md.split("\n").filter((l) => /^\| \*\*E\d+ /.test(l));
  assert.equal(rows.length, 10);
  const fromTable = {};
  for (const row of rows) {
    const lane = `e${row.match(/^\| \*\*E(\d+)/)[1]}`;
    const quotes = [...row.split("|")[3].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    const sources = laneEvents(lane).flatMap((e) => (e.kind === "review" && e.verdict !== "aprovado" ? [e.source] : []));
    assert.equal(quotes.length, sources.length, `${lane}: ${quotes.length} motivos na tabela × ${sources.length} revisões não aprovadas`);
    sources.forEach((s, i) => (fromTable[s] = quotes[i]));
  }
  assert.deepEqual(fromTable, REASONS_PT);
}));

test("en.ts: um motivo traduzido para cada motivo PT, sem chave a mais", () => {
  assert.deepEqual(Object.keys(en.reasons).sort(), Object.keys(REASONS_PT).sort());
  for (const k of Object.keys(REASONS_PT)) assert.ok(en.reasons[k]?.trim(), k);
});

for (const [lang, copy] of Object.entries({ pt, en })) {
  test(`${lang}: todo commit tem assunto ≤ 70 caracteres; todo motivo é de revisão não aprovada`, () => {
    for (const e of events) {
      if (e.kind === "commit") {
        const s = copy.commitSubjects[e.hash];
        assert.ok(s && s.length <= 70, `${e.hash}: ${s}`);
      }
    }
    assert.equal(Object.keys(copy.commitSubjects).length, 26);
    const notApproved = events.filter((e) => e.kind === "review" && e.verdict !== "aprovado").map((e) => e.source);
    assert.deepEqual(Object.keys(copy.reasons).sort(), [...notApproved].sort());
  });

  test(`${lang}: resumo calculado diz 10 / 26 (11/15) / 24 / 7`, () => {
    const text = fill(copy.ui.summary, { ...summarize() });
    assert.doesNotMatch(text, /\{\w+\}/);
    for (const n of ["10", "26", "11", "15", "24", "7"]) assert.match(text, new RegExp(`\\b${n}\\b`));
  });

  test(`${lang}: altura da trilha = pior caso (E9: 2 commits, 2 revisões com motivo, 2 sem)`, () => {
    assert.equal(rowLines(laneEvents("e9")[1], copy.reasons), 4);
    assert.equal(trailRem(copy.reasons, 1.25, 0.75), 2 * 2 + 2 * 5.75 + 2 * 3.25);
  });
}

test("pt e en têm as mesmas chaves", () => {
  const keys = (o) => Object.keys(o).sort();
  assert.deepEqual(keys(pt.lanes), keys(en.lanes));
  assert.deepEqual(keys(pt.commitSubjects), keys(en.commitSubjects));
  assert.deepEqual(keys(pt.reasons), keys(en.reasons));
  assert.deepEqual(keys(pt.ui), keys(en.ui));
});
