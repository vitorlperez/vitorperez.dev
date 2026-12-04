// Testes da correspondência pergunta → resposta da demo Allstacks.
// Rodar: node --test components/demos/allstacks/engine.test.mjs
// (Node ≥ 22.18/23.6 remove os tipos dos .ts sozinho; usa os dados reais de content/demos/allstacks.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { answer, niceScale, parse, queryFor, run, tokenize } from "./engine.ts";
import { dataset, lexicon } from "../../../content/demos/allstacks/data.ts";
import { copy as ptCopy } from "../../../content/demos/allstacks/pt.ts";
import { copy as enCopy } from "../../../content/demos/allstacks/en.ts";
import { ui as ptUi } from "../../../content/demos/allstacks/ui-pt.ts";
import { ui as enUi } from "../../../content/demos/allstacks/ui-en.ts";

const plan = (q) => parse(q, lexicon, dataset);
const ask = (q, copy = ptCopy) => answer(q, dataset, lexicon, copy);
// Intl usa espaço fino/rígido em alguns formatos; compara com espaços normais.
const flat = (s) => s.replace(/[  ]/g, " ");

test("tokenize: minúsculas, sem acento, sem pontuação", () => {
  assert.deepEqual(tokenize("  Qual TIME teve o maior Cycle-Time em OUTUBRO?? "), [
    "qual", "time", "teve", "o", "maior", "cycle", "time", "em", "outubro",
  ]);
  assert.deepEqual(tokenize("Revisão de PR, não é?"), ["revisao", "de", "pr", "nao", "e"]);
  assert.deepEqual(tokenize("Mobile team's"), ["mobile", "team", "s"]);
  assert.deepEqual(tokenize("   "), []);
});

test("as 4 sugestões em PT viram os planos esperados", () => {
  const [s1, s2, s3, s4] = ptUi.suggestions;
  assert.deepEqual(plan(s1), { kind: "rank", metric: "cycle", teams: [], month: 10, dir: "max" });
  assert.deepEqual(plan(s2), { kind: "trend", metric: "throughput", team: "mobile", month: null });
  assert.deepEqual(plan(s3), { kind: "rank", metric: "review", teams: [], month: null, dir: "max" });
  assert.deepEqual(plan(s4), { kind: "by_sprint", metric: "throughput", month: null, dir: "max" });
});

test("as 4 sugestões em EN viram os mesmos planos que em PT", () => {
  ptUi.suggestions.forEach((pt, i) => assert.deepEqual(plan(enUi.suggestions[i]), plan(pt), enUi.suggestions[i]));
});

test("respostas das sugestões (PT): frase com o vencedor e o valor certos", () => {
  const [s1, s2, s3, s4] = ptUi.suggestions;
  assert.equal(
    ask(s1).sentence,
    "Time com maior cycle time médio em outubro: Pagamentos, com 6,4 dias. Menor: Plataforma, com 3,7 dias.",
  );
  assert.equal(
    flat(ask(s2).sentence),
    "Throughput do time Mobile de agosto a outubro: de 11 itens na S1 para 22 itens na S6 (+100%). Pico na S6, com 22 itens.",
  );
  assert.equal(
    ask(s3).sentence,
    "Time com maior tempo médio de revisão de PR de agosto a outubro: Pagamentos, com 16,5 h. Menor: Plataforma, com 7,7 h.",
  );
  assert.equal(
    ask(s4).sentence,
    "Sprint com maior throughput de agosto a outubro: S6, com 63 itens. Menor: S1, com 44 itens.",
  );
});

test("respostas das sugestões (EN)", () => {
  const [s1, s2, , s4] = enUi.suggestions;
  assert.equal(
    ask(s1, enCopy).sentence,
    "Team with the highest average cycle time in October: Payments, at 6.4 days. Lowest: Platform, at 3.7 days.",
  );
  assert.equal(
    ask(s2, enCopy).sentence,
    "Mobile team throughput from August to October: from 11 items in S1 to 22 items in S6 (+100%). Peak in S6, at 22 items.",
  );
  assert.match(ask(s4, enCopy).sentence, /^Sprint with the highest throughput .*: S6, at 63 items\./);
});

test("variações livres caem na mesma resposta (sinônimos, caixa, acento, ordem)", () => {
  const base = plan("Qual time teve o maior cycle time em outubro?");
  for (const q of [
    "maior cycle time em outubro",
    "QUAL EQUIPE TEVE O MAIOR TEMPO DE CICLO EM OUTUBRO",
    "em outubro, qual time demorou mais? (cycle time)",
    "which team had the longest cycle time in october",
  ]) {
    assert.deepEqual(plan(q), base, q);
  }
  assert.deepEqual(plan("quem entregou mais em setembro?"), {
    kind: "rank", metric: "throughput", teams: [], month: 9, dir: "max",
  });
  assert.equal(plan("Evolução da revisão de PR de Pagamentos").kind, "trend");
  assert.equal(plan("payments review time trend").team, "payments");
});

test("ordem: menor / melhor / pior dependem da métrica", () => {
  assert.equal(plan("qual time tem o menor cycle time?").dir, "min");
  assert.equal(plan("which team is fastest at reviews?").dir, "min");
  assert.equal(plan("qual time tem o melhor cycle time?").dir, "min", "tempo: melhor = menor");
  assert.equal(plan("qual time tem o melhor throughput?").dir, "max", "itens: melhor = maior");
  assert.equal(plan("qual time tem o pior throughput?").dir, "min");
  assert.equal(plan("worst PR review time").dir, "max");
  const r = ask("qual time tem o menor cycle time em outubro?");
  assert.equal(r.sentence, "Time com menor cycle time médio em outubro: Plataforma, com 3,7 dias. Maior: Pagamentos, com 6,4 dias.");
  assert.equal(r.chart.top, 2, "o destaque é a barra do menor (última no ranking decrescente)");
});

test("times: 1 → evolução; 2 → ranking só entre eles; os 3 → ranking de todos", () => {
  assert.deepEqual(plan("compare throughput de Mobile e Pagamentos"), {
    kind: "rank", metric: "throughput", teams: ["payments", "mobile"], month: null, dir: "max",
  });
  assert.deepEqual(plan("throughput de plataforma, pagamentos e mobile").teams, []);
  const r = ask("compare throughput de Mobile e Pagamentos");
  assert.equal(r.read.teams, "Pagamentos e Mobile");
  assert.deepEqual(r.chart.points.map((p) => p.label), ["Mobile", "Pagamentos"]);
});

test("'sprint' pede o recorte por sprint; 'time' + 'sprint' continua por time", () => {
  assert.equal(plan("qual sprint teve o maior cycle time?").kind, "by_sprint");
  assert.equal(plan("qual time teve o maior cycle time nas sprints de outubro?").kind, "rank");
  assert.equal(plan("cycle time por sprint em setembro").month, 9);
  const r = ask("qual sprint teve o maior cycle time?");
  assert.equal(r.sentence, "Sprint com maior cycle time médio de agosto a outubro: S4, com 5,1 dias. Menor: S1, com 4,2 dias.");
});

test("fora do repertório: resposta honesta, sem gráfico nem consulta", () => {
  for (const q of ["qual é a previsão do tempo?", "how is the Mobile team doing?", "lead time de agosto", "asdf"]) {
    const r = ask(q);
    assert.equal(r.kind, "help", q);
    assert.equal(r.sentence, ptCopy.unknown);
    assert.equal("chart" in r, false);
  }
  const r = ask("throughput em janeiro");
  assert.equal(r.kind, "help");
  assert.equal(r.sentence, "Os dados desta demo vão de agosto a outubro; não há sprints em janeiro. Experimente:");
  assert.deepEqual(plan("cycle time in december"), { kind: "out_of_range", month: 12 });
  assert.equal(ask("   "), null, "vazio não responde (a tela mostra o erro do campo)");
});

test("palavras ambíguas não viram mês: 'set', 'out', 'may'", () => {
  assert.equal(plan("set the cycle time ranking out").month, null);
  assert.equal(plan("which team may have the highest throughput").month, null);
});

test("consulta gerada acompanha o plano", () => {
  assert.deepEqual(queryFor(plan("Qual time teve o maior cycle time em outubro?")), [
    "SprintMetric.objects",
    "  .filter(start__month=10)",
    '  .values("team__name")',
    '  .annotate(value=Avg("cycle_time_days"))',
    '  .order_by("-value")',
  ]);
  assert.deepEqual(queryFor(plan("Como evoluiu o throughput do time Mobile?")), [
    "SprintMetric.objects",
    '  .filter(team__slug="mobile")',
    '  .order_by("number")',
    '  .values("number", "throughput")',
  ]);
  assert.deepEqual(queryFor(plan("Qual sprint entregou mais itens no total?")), [
    "SprintMetric.objects",
    '  .values("number")',
    '  .annotate(value=Sum("throughput"))',
    '  .order_by("number")',
  ]);
  const q = queryFor(plan("revisão de PR de pagamentos e mobile em setembro"));
  assert.equal(q[1], '  .filter(team__slug__in=["payments", "mobile"])');
  assert.equal(q[2], "  .filter(start__month=9)");
  // A tela reserva 6 linhas: nenhuma consulta passa disso.
  assert.ok(q.length <= 6);
});

test("run: ranking decrescente, por sprint cronológico, evolução filtrada por mês", () => {
  const r = run(plan("compare o tempo de revisão de PR entre os times"), dataset);
  assert.deepEqual(r.points, [
    { key: "payments", value: 16.5 },
    { key: "mobile", value: 9.5 },
    { key: "platform", value: 7.7 },
  ]);
  const s = run(plan("Qual sprint entregou mais itens no total?"), dataset);
  assert.deepEqual(s.points.map((p) => p.value), [44, 48, 48, 54, 55, 63]);
  assert.equal(s.top, 5);
  const t = run(plan("cycle time do time mobile em setembro"), dataset);
  assert.deepEqual(t.points, [{ key: "S3", value: 4.6 }, { key: "S4", value: 5 }]);
});

test("modelo do gráfico: título, eixo com topo redondo, tabela alternativa", () => {
  const r = ask("Qual time teve o maior cycle time em outubro?");
  assert.equal(r.chart.type, "bar");
  assert.equal(r.chart.title, "Cycle time (dias) por time, em outubro");
  assert.equal(r.chart.categoryHeader, "Time");
  assert.equal(r.chart.valueHeader, "Cycle time (dias)");
  assert.deepEqual(r.chart.points.map((p) => [p.label, p.display]), [["Pagamentos", "6,4"], ["Mobile", "4,2"], ["Plataforma", "3,7"]]);
  assert.equal(r.chart.top, 0);
  assert.ok(r.chart.scale.top >= 6.4);
  assert.equal(r.chart.scale.ticks[0].value, 0);
  assert.equal(ask("Como evoluiu o throughput do time Mobile?").chart.type, "line");
  assert.deepEqual(r.read, { metric: "cycle time médio", teams: "todos", period: "outubro", view: "comparação entre times" });
});

test("niceScale: passos 1/2/2.5/5 × 10ⁿ e topo ≥ máximo", () => {
  assert.deepEqual(niceScale(6.4), { top: 8, ticks: [0, 2, 4, 6, 8] });
  assert.deepEqual(niceScale(63), { top: 80, ticks: [0, 20, 40, 60, 80] });
  assert.deepEqual(niceScale(16.5), { top: 20, ticks: [0, 5, 10, 15, 20] });
  assert.deepEqual(niceScale(22), { top: 30, ticks: [0, 10, 20, 30] });
  assert.deepEqual(niceScale(0), { top: 1, ticks: [0, 1] });
  for (const m of [0.3, 1, 4.6, 7, 9.99, 26, 150, 1234]) {
    const s = niceScale(m);
    assert.ok(s.top >= m && s.ticks.at(-1) === s.top && s.ticks.length <= 6, String(m));
  }
});

test("PT e EN têm 4 sugestões e todas têm gráfico", () => {
  for (const [ui, copy] of [[ptUi, ptCopy], [enUi, enCopy]]) {
    assert.equal(ui.suggestions.length, 4);
    for (const s of ui.suggestions) assert.equal(ask(s, copy).kind, "chart", s);
  }
});
