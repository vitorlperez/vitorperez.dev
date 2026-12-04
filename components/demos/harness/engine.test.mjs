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

test("hashes e datas batem com o git log", { skip: !existsSync(new URL(".git", ROOT)) }, () => {
  for (const e of events) {
    if (e.kind !== "commit") continue;
    const out = execFileSync("git", ["log", "-1", "--format=%h|%cI|%s", e.hash], { cwd: ROOT }).toString().trim();
    const [hash, at, subject] = out.split("|");
    assert.equal(hash, e.hash);
    assert.equal(at, e.at, e.hash);
    assert.ok(subject.startsWith(`${e.type}(`), `${e.hash} é ${e.type}`);
    assert.match(subject, new RegExp(`^${e.type}\\(${e.lane}[-)]`), `${e.hash} é da esteira ${e.lane}`);
  }
});

test("fontes das revisões existem em docs/pesquisa/qa e a linha cita o veredito", { skip: !existsSync(new URL("docs/pesquisa/qa", ROOT)) }, () => {
  const word = { aprovado: /APROVADO/, "aprovado-ressalvas": /APROVADO \(?COM RESSALVAS/, reprovado: /REPROVADO/, achados: /CORRIGIDO/ };
  for (const e of events) {
    if (e.kind !== "review") continue;
    const [file, line] = e.source.split(":");
    const text = readFileSync(new URL(`docs/pesquisa/qa/${file}`, ROOT), "utf8").split("\n")[Number(line) - 1] ?? "";
    assert.match(text.toUpperCase(), word[e.verdict], e.source);
  }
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
