// V6 · ícones de tecnologia: toda tecnologia das stacks (PT/EN) tem decisão (ícone ou sem ícone) e o sprite é coerente.
// Uso: node --test lib/tech-icons.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { TECH_ICON, TECH_SEM_ICONE } from "./tech-icons.ts";
import pt from "../content/site/pt/index.ts";
import en from "../content/site/en/index.ts";

const sprite = await readFile(new URL("../public/media/tech/tech.svg", import.meta.url), "utf8");

for (const [lang, dict] of [["pt", pt], ["en", en]]) {
  test(`${lang}: todo nome de experience.entries[].stack está em TECH_ICON ou TECH_SEM_ICONE`, () => {
    const names = new Set(dict.experience.entries.flatMap((e) => e.stack));
    assert.ok(names.size > 30, "stack não lida");
    const pendentes = [...names].filter((n) => !(n in TECH_ICON) && !TECH_SEM_ICONE.includes(n));
    assert.deepEqual(pendentes, [], `tecnologia sem decisão de ícone: ${pendentes.join(", ")} (editar scripts/media/tech-icons.mjs)`);
  });
}

test("nenhum nome está nos dois mapas", () => {
  assert.deepEqual(TECH_SEM_ICONE.filter((n) => n in TECH_ICON), []);
});

test("todo slug de TECH_ICON existe como <symbol id> no sprite, e o sprite tem exatamente esses 21", () => {
  const slugs = [...new Set(Object.values(TECH_ICON))].sort();
  const ids = [...sprite.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]).sort();
  assert.equal(slugs.length, 21);
  assert.deepEqual(ids, slugs);
});

test("sprite sem fill= nem style= (herda currentColor)", () => {
  const body = sprite.replace(/<!--[\s\S]*?-->/g, "");
  assert.doesNotMatch(body, /\bfill=|\bstyle=/);
});
