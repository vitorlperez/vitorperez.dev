// X3: separação do número dos metrics para o contador. Rodar: node --test components/sections/experience/countable.test.mjs
// (Node ≥ 23.6 remove os tipos dos .ts sozinho; usa os valores reais de content/site.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { countable } from "./countable.ts";
import pt from "../../../content/site/pt/index.ts";
import en from "../../../content/site/en/index.ts";

const pick = (c) => c && { prefix: c.prefix, digits: c.digits, suffix: c.suffix, n: c.n, dec: c.dec, grouped: c.grouped };

test("os 1ºs números das empresas em PT", () => {
  assert.deepEqual(pick(countable("US$ 10 mi", "pt")), { prefix: "US$ ", digits: "10", suffix: " mi", n: 10, dec: 0, grouped: false });
  assert.deepEqual(pick(countable("+1000", "pt")), { prefix: "+", digits: "1000", suffix: "", n: 1000, dec: 0, grouped: false });
  assert.deepEqual(pick(countable("6.000+", "pt")), { prefix: "", digits: "6.000", suffix: "+", n: 6000, dec: 0, grouped: true });
});

test("os 1ºs números das empresas em EN", () => {
  assert.deepEqual(pick(countable("US$10M", "en")), { prefix: "US$", digits: "10", suffix: "M", n: 10, dec: 0, grouped: false });
  assert.deepEqual(pick(countable("1,000+", "en")), { prefix: "", digits: "1,000", suffix: "+", n: 1000, dec: 0, grouped: true });
  assert.deepEqual(pick(countable("6,000+", "en")), { prefix: "", digits: "6,000", suffix: "+", n: 6000, dec: 0, grouped: true });
});

test("decimal no separador do idioma", () => {
  assert.deepEqual(pick(countable("99,5%", "pt")), { prefix: "", digits: "99,5", suffix: "%", n: 99.5, dec: 1, grouped: false });
  assert.deepEqual(pick(countable("99.5%", "en")), { prefix: "", digits: "99.5", suffix: "%", n: 99.5, dec: 1, grouped: false });
  assert.equal(countable("+R$ 3 bi", "pt").n, 3);
});

test("ambíguo no idioma fica estático (null), nunca conta até o número errado", () => {
  assert.equal(countable("1.5 mi", "pt"), null); // não é milhar (grupo de 1 dígito) nem decimal (",")
  assert.equal(countable("1,5M", "en"), null);
  assert.equal(countable("6.00+", "pt"), null);
  assert.equal(countable("1,2,3", "pt"), null);
  assert.equal(countable("3 → 89", "pt"), null); // dois números
  assert.equal(countable("sem número", "pt"), null);
});

test("valores ≤ 1 ficam estáticos (sem rampa)", () => {
  assert.equal(countable("+1 mi", "pt"), null);
  assert.equal(countable("1M+", "en"), null);
  assert.equal(countable("0,5%", "pt"), null);
});

test("todos os metrics do conteúdo: ou estático, ou o número bate com o texto", () => {
  for (const [lang, dict] of [["pt", pt], ["en", en]]) {
    for (const e of dict.experience.entries) {
      for (const m of e.metrics ?? []) {
        const c = countable(m.value, lang);
        if (!c) continue;
        assert.equal(`${c.prefix}${c.digits}${c.suffix}`, m.value);
        const fmt = new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en", { minimumFractionDigits: c.dec, maximumFractionDigits: c.dec, useGrouping: c.grouped });
        assert.equal(fmt.format(c.n), c.digits, `${lang} ${m.value}`);
      }
    }
  }
});
