// Testes do fluxo da demo Cloudiabot. Rodar: node --test components/demos/cloudiabot/engine.test.mjs
// (Node ≥ 22.18/23.6 remove os tipos dos .ts sozinho; usa os textos reais de content/demos/cloudiabot.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { clock, eventLines, fill, isDone, NODES, options, reply, start } from "./engine.ts";
import { copy as pt } from "../../../content/demos/cloudiabot/pt.ts";
import { copy as en } from "../../../content/demos/cloudiabot/en.ts";

const langs = { pt, en };

/** Responde em sequência; falha se alguma resposta for recusada. */
function play(s, ids) {
  let conv = start(s);
  const results = [];
  for (const id of ids) {
    const r = reply(conv, id, s);
    assert.ok(r, `resposta ${id} recusada no nó ${conv.node}`);
    results.push(r);
    conv = r.next;
  }
  return { conv, results };
}

const HAPPY = ["cardio", "d14", "11:30", "yes"];

for (const [lang, { script: s, ui }] of Object.entries(langs)) {
  test(`${lang}: início no nó especialidade, 2 mensagens do bot, sem evento`, () => {
    const conv = start(s);
    assert.equal(conv.node, "specialty");
    assert.deepEqual(conv.messages.map((m) => m.from), ["bot", "bot"]);
    assert.equal(conv.event, null);
    assert.deepEqual(options(conv, s).map((o) => o.id), ["cardio", "derma", "pedia"]);
  });

  test(`${lang}: caminho feliz passa pelos 5 nós na ordem`, () => {
    let conv = start(s);
    const seen = [conv.node];
    for (const id of HAPPY) {
      conv = reply(conv, id, s).next;
      seen.push(conv.node);
    }
    assert.deepEqual(seen, [...NODES]);
    assert.ok(isDone(conv));
    assert.deepEqual(options(conv, s), [], "no fim não há respostas rápidas");
  });

  test(`${lang}: o bot usa as escolhas (sem placeholder sobrando)`, () => {
    const { conv } = play(s, HAPPY);
    const sp = s.specialties[0];
    const date = s.dates[1].label;
    const time = s.times.d14[1].label;
    const texts = conv.messages.map((m) => m.text).join("\n");
    assert.ok(texts.includes(sp.doctor));
    assert.ok(texts.includes(date));
    assert.ok(texts.includes(time));
    for (const m of conv.messages) {
      assert.doesNotMatch(m.text, /\{\w+\}/, m.text);
      for (const [, v] of m.card ?? []) assert.doesNotMatch(v, /\{\w+\}/, v);
    }
    const card = conv.messages.find((m) => m.card).card;
    assert.deepEqual(card.map(([l]) => l), [...s.cardLabels]);
    assert.deepEqual(card.map(([, v]) => v), [sp.label, sp.doctor, fill(s.when, { date, time }), s.protocol]);
  });

  test(`${lang}: horário escolhido faz pop; mensagens da pessoa = rótulo da resposta`, () => {
    const { conv } = play(s, HAPPY);
    const user = conv.messages.filter((m) => m.from === "user");
    assert.deepEqual(user.map((m) => Boolean(m.pop)), [false, false, true, false]);
    assert.equal(user[0].text, s.specialties[0].label);
    assert.equal(user[3].text, s.confirmYes);
  });

  test(`${lang}: "Trocar horário" volta ao nó horário da mesma data, quantas vezes for`, () => {
    const { conv } = play(s, ["derma", "d16", "07:30", "change", "13:00", "change", "17:30", "yes"]);
    assert.ok(isDone(conv));
    assert.equal(conv.picks.date, "d16");
    assert.equal(conv.picks.time, "17:30");
    assert.equal(conv.event.slot, "2027-09-16T17:30");
    const afterChange = play(s, ["derma", "d16", "07:30", "change"]).conv;
    assert.equal(afterChange.node, "time");
    assert.equal(afterChange.picks.time, undefined);
    assert.deepEqual(options(afterChange, s).map((o) => o.id), ["07:30", "13:00", "17:30"]);
  });

  test(`${lang}: resposta fora do nó atual é recusada e nada muda`, () => {
    const conv = start(s);
    assert.equal(reply(conv, "d14", s), null);
    assert.equal(reply(conv, "yes", s), null);
    assert.equal(reply(conv, "", s), null);
    const done = play(s, HAPPY).conv;
    assert.equal(reply(done, "yes", s), null, "conversa encerrada não aceita resposta");
    const t = play(s, ["pedia", "d13"]).conv;
    assert.equal(reply(t, "11:30", s), null, "horário de outra data não vale");
  });

  test(`${lang}: eventos do webhook: 8 linhas, nó de origem, relógio crescente`, () => {
    const { conv, results } = play(s, HAPPY);
    results.forEach((r, i) => {
      assert.equal(r.userEvent.event, "message.received");
      assert.equal(r.userEvent.node, NODES[i]);
      assert.equal(r.userEvent.reply_id, HAPPY[i]);
      assert.equal(r.userEvent.at, clock(i + 1));
      assert.equal(eventLines(r.userEvent).length, 8);
    });
    assert.equal(conv.event.event, "appointment.created");
    assert.equal(conv.event.node, "booking");
    assert.equal(conv.event.slot, "2027-09-14T11:30");
    assert.equal(conv.event.appointment_id, "apt_2041");
    assert.equal(conv.event.at, clock(5));
    assert.equal(eventLines(conv.event).length, 8);
    assert.deepEqual(results.map((r) => r.botCount), [1, 1, 1, 2]);
  });

  test(`${lang}: toda linha de JSON possível cabe em 41 colunas (coluna de 20rem / 360px)`, () => {
    for (const sp of s.specialties)
      for (const d of s.dates)
        for (const t of s.times[d.id]) {
          const { results, conv } = play(s, [sp.id, d.id, t.id, "change", t.id, "yes"]);
          for (const ev of [...results.map((r) => r.userEvent), conv.event])
            for (const line of eventLines(ev)) assert.ok(line.length <= 41, `${line.length}: ${line}`);
        }
  });

  test(`${lang}: respostas rápidas curtas (cabem numa linha a partir de 26rem)`, () => {
    const conv = start(s);
    const sets = [options(conv, s), s.dates, ...Object.values(s.times), [{ label: s.confirmYes }, { label: s.confirmChange }], [{ label: ui.restart }]];
    for (const set of sets) {
      const chars = set.reduce((n, o) => n + o.label.length, 0);
      assert.ok(chars <= 38, `${chars} caracteres: ${set.map((o) => o.label).join(" | ")}`);
    }
  });

  test(`${lang}: 3 datas, 3 horários por data, 5 nós com rótulo`, () => {
    assert.equal(s.dates.length, 3);
    for (const d of s.dates) assert.equal(s.times[d.id].length, 3, d.id);
    assert.equal(ui.nodes.length, NODES.length);
  });
}

test("PT e EN têm os mesmos ids (mesmo fluxo nos dois idiomas)", () => {
  const ids = (s) => ({
    sp: s.specialties.map((x) => x.id),
    d: s.dates.map((x) => [x.id, x.iso]),
    t: Object.fromEntries(Object.entries(s.times).map(([k, v]) => [k, v.map((x) => x.id)])),
    p: s.protocol,
  });
  assert.deepEqual(ids(pt.script), ids(en.script));
});

test("datas ISO batem com o dia da semana do rótulo", () => {
  const wd = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const wdEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  pt.script.dates.forEach((d, i) => {
    const day = new Date(`${d.iso}T12:00:00Z`).getUTCDay();
    assert.ok(d.label.startsWith(wd[day]), d.label);
    assert.ok(en.script.dates[i].label.startsWith(wdEn[day]), en.script.dates[i].label);
  });
});

test("fill e clock", () => {
  assert.equal(fill("{a} e {b} {c}", { a: 1, b: "x" }), "1 e x {c}");
  assert.equal(clock(0), "09:41:00");
  assert.equal(clock(1), "09:41:08");
  assert.equal(clock(8), "09:42:04");
});
