// Testes do roteamento da demo Estoca. Rodar: node --test components/demos/estoca/engine.test.mjs
// (Node ≥ 22.18/23.6 remove os tipos dos .ts sozinho; usa os dados reais de content/demos/estoca.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { activeLines, CODE, dbName, fill, finalPhase, hostOf, parseSlug, route } from "./engine.ts";
import { tenants as ptTenants } from "../../../content/demos/estoca/pt.ts";
import { tenants as enTenants } from "../../../content/demos/estoca/en.ts";
import { ui as ptUi } from "../../../content/demos/estoca/ui-pt.ts";
import { ui as enUi } from "../../../content/demos/estoca/ui-en.ts";

const pt = { tenants: ptTenants, ui: ptUi };
const en = { tenants: enTenants, ui: enUi };

const slugOf = (input) => {
  const r = parseSlug(input);
  return r.ok ? r.slug : r.error;
};

test("parseSlug: aceita slug puro, host completo e URL", () => {
  assert.equal(slugOf("acme"), "acme");
  assert.equal(slugOf("  ACME "), "acme");
  assert.equal(slugOf("acme.estoca.app"), "acme");
  assert.equal(slugOf("https://norte.estoca.app/pedidos?page=2"), "norte");
  assert.equal(slugOf("http://ribeira.estoca.app:8000/"), "ribeira");
  assert.equal(slugOf("loja-2"), "loja-2");
  assert.equal(slugOf("a.b.estoca.app"), "a", "o slug é o 1º rótulo do host");
});

test("parseSlug: recusa vazio, domínio raiz e rótulo inválido", () => {
  assert.equal(slugOf(""), "empty");
  assert.equal(slugOf("   "), "empty");
  assert.equal(slugOf("estoca.app"), "empty");
  assert.equal(slugOf("https://estoca.app/x"), "empty");
  assert.equal(slugOf(".estoca.app"), "empty");
  assert.equal(slugOf("-acme"), "invalid");
  assert.equal(slugOf("acme-"), "invalid");
  assert.equal(slugOf("ac_me"), "invalid");
  assert.equal(slugOf("açaí"), "invalid");
  assert.equal(slugOf("a".repeat(63)), "a".repeat(63));
  assert.equal(slugOf("a".repeat(64)), "invalid");
});

test("route: cada tenant vai para o próprio banco, com dados diferentes", () => {
  for (const data of [pt, en]) {
    const seen = new Set();
    for (const t of data.tenants) {
      const r = route(t.slug, data.tenants);
      assert.equal(r.kind, "ok");
      assert.equal(r.db, `db_${t.slug}`);
      assert.equal(r.tenant, t);
      assert.equal(finalPhase(r), 3);
      seen.add(r.tenant.orders[0].id);
    }
    assert.equal(seen.size, data.tenants.length, "pedidos não se repetem entre bancos");
  }
});

test("route: tenant desconhecido é 404 e para no middleware", () => {
  const r = route("atlas", pt.tenants);
  assert.deepEqual(r, { kind: "not_found", slug: "atlas" });
  assert.equal(finalPhase(r), 2);
  assert.deepEqual(activeLines(2, r), [1, 2, 3], "acende o if + return 404");
  assert.equal(route("ACME", pt.tenants).kind, "not_found", "route recebe slug já normalizado");
});

test("activeLines: segue o pseudocódigo", () => {
  const ok = route("acme", pt.tenants);
  assert.deepEqual(activeLines(0, ok), []);
  assert.deepEqual(activeLines(1, ok), [0]);
  assert.deepEqual(activeLines(2, ok), [1]);
  assert.deepEqual(activeLines(3, ok), [4, 5]);
  assert.equal(CODE.length, 6);
  for (const line of CODE) assert.ok(line.length <= 32, `linha curta para caber em 360px: ${line}`);
});

test("helpers", () => {
  assert.equal(dbName("loja-2"), "db_loja_2");
  assert.equal(hostOf("acme"), "acme.estoca.app");
  assert.equal(fill("{n} pedidos em {db}", { n: 4, db: "db_acme" }), "4 pedidos em db_acme");
  assert.equal(fill("{x}", {}), "{x}");
});

test("dados: PT e EN espelhados, 4 pedidos por tenant, atalho 404 não existe", () => {
  for (const data of [pt, en]) {
    assert.equal(data.tenants.length, 3);
    for (const t of data.tenants) {
      assert.equal(t.orders.length, 4, t.slug);
      assert.ok(parseSlug(t.slug).ok, t.slug);
      for (const o of t.orders) assert.ok(o.status in data.ui.status, o.id);
    }
    assert.deepEqual(data.ui.shortcuts, data.tenants.map((t) => t.slug), "atalhos = tenants");
    assert.equal(route(data.ui.missingSlug, data.tenants).kind, "not_found");
    assert.equal(data.ui.steps.length, 3);
    assert.equal(data.ui.cols.length, 4);
  }
  assert.deepEqual(pt.tenants.map((t) => t.slug), en.tenants.map((t) => t.slug));
  assert.deepEqual(
    pt.tenants.flatMap((t) => t.orders.map((o) => o.id)),
    en.tenants.flatMap((t) => t.orders.map((o) => o.id)),
  );
  assert.deepEqual(Object.keys(pt.ui).sort(), Object.keys(en.ui).sort());
  // A legenda define "tenant" para leigo na 1ª frase (revisão r1, item 3).
  assert.match(pt.ui.caption, /^Tenant é cada empresa-cliente/);
  assert.match(en.ui.caption, /^A tenant is each client company/);
});
