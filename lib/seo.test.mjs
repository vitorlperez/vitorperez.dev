// v5-S · contrato de rota/SEO/navegação: buildMetadata (home e página interna), langAlternates,
// sitemap e os hrefs do shell. Rodar: node --test lib/seo.test.mjs (Node ≥ 23.6 remove os tipos dos .ts).
// Os .ts usam o alias "@/" (tsconfig); um hook de resolução mínimo, só deste teste, o traduz para a raiz
// do repositório e completa a extensão .ts. Sem dependência nova.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const ROOT = new URL("../", import.meta.url).href;
const hook = `
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = ${JSON.stringify(ROOT)};
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const base = new URL(specifier.slice(2), ROOT).href;
    for (const url of [base, base + ".ts", base + "/index.ts"]) {
      if (/\\.[a-z]+$/.test(url) && existsSync(fileURLToPath(url))) return next(url, context);
    }
  }
  return next(specifier, context);
}`;
register(`data:text/javascript,${encodeURIComponent(hook)}`, import.meta.url);

const { buildMetadata, langAlternates, langPath, pagePath, LANG_ALTERNATES, PAGE_PATHS, SITE_URL } = await import("./seo.ts");
const { default: sitemap } = await import("../app/sitemap.ts");
const { navHref, indexHref, langSwitchHref, PAGE_NAV_ID } = await import("../components/shell/contract.ts");
const { default: pt } = await import("../content/site/pt/index.ts");
const { default: en } = await import("../content/site/en/index.ts");
const { default: ptHerdr } = await import("../content/site/pt/herdr.ts");

test("langPath e langAlternates por caminho, com x-default em /en", () => {
  assert.equal(langPath("pt"), "/pt");
  assert.equal(langPath("en", "/herdr"), "/en/herdr");
  assert.deepEqual(langAlternates(), { "pt-BR": "/pt", en: "/en", "x-default": "/en" });
  assert.deepEqual(langAlternates("/herdr"), { "pt-BR": "/pt/herdr", en: "/en/herdr", "x-default": "/en/herdr" });
  assert.deepEqual(LANG_ALTERNATES, langAlternates());
});

test("buildMetadata sem page = home do idioma (igual à de antes da v5)", () => {
  const m = buildMetadata("pt", pt);
  assert.equal(m.title, pt.meta.title);
  assert.equal(m.description, pt.meta.description);
  assert.equal(m.alternates.canonical, "/pt");
  assert.deepEqual(m.alternates.languages, langAlternates());
  assert.equal(m.openGraph.url, "/pt");
  assert.equal(m.openGraph.title, pt.meta.title);
  assert.equal(m.twitter.title, pt.meta.title);
});

test("buildMetadata com page: canonical, hreflang, og:url e textos da página", () => {
  const m = buildMetadata("pt", pt, { path: "/herdr", ...ptHerdr.meta });
  assert.equal(m.title, ptHerdr.meta.title);
  assert.equal(m.description, ptHerdr.meta.description);
  assert.equal(m.alternates.canonical, "/pt/herdr");
  assert.deepEqual(m.alternates.languages, langAlternates("/herdr"));
  assert.equal(m.openGraph.url, "/pt/herdr");
  assert.equal(m.openGraph.title, ptHerdr.meta.title);
  assert.equal(m.openGraph.description, ptHerdr.meta.description);
  assert.equal(m.twitter.title, ptHerdr.meta.title);
  assert.equal(m.openGraph.locale, "pt_BR");
  // OG da página reaproveita a imagem da home (risco f.9).
  assert.deepEqual(m.openGraph.images, buildMetadata("pt", pt).openGraph.images);
});

test("sitemap: home e páginas internas nos dois idiomas, cada uma com o hreflang da própria página", () => {
  const entries = sitemap();
  const urls = entries.map((e) => e.url.slice(SITE_URL.length));
  assert.deepEqual(urls, ["/en", "/pt", ...PAGE_PATHS.flatMap((p) => [`/en${p}`, `/pt${p}`])]);
  assert.ok(PAGE_PATHS.includes("/herdr"));
  for (const e of entries) {
    const path = pagePath(e.url.slice(SITE_URL.length));
    const expected = Object.fromEntries(Object.entries(langAlternates(path)).map(([k, v]) => [k, SITE_URL + v]));
    assert.deepEqual(e.alternates.languages, expected, e.url);
  }
});

test("hrefs do shell: âncora pura na home, /lang#id nas páginas internas, idioma por caminho", () => {
  assert.equal(navHref("pt", "fluxo"), "/pt#fluxo");
  assert.equal(indexHref("pt", "fluxo", null), "#fluxo");
  assert.equal(indexHref("en", "fluxo", "herdr"), "/en#fluxo");
  assert.equal(pagePath("/pt"), "");
  assert.equal(pagePath("/pt/"), "");
  assert.equal(pagePath("/en/herdr"), "/herdr");
  assert.equal(pagePath("/pt/herdr/"), "/herdr");
  assert.equal(langSwitchHref("en", ""), "/en");
  assert.equal(langSwitchHref("en", "/herdr"), "/en/herdr");
  assert.equal(langSwitchHref("pt", "/herdr", "numeros"), "/pt/herdr#numeros");
  // O item marcado como página atual existe no índice dos dois idiomas.
  for (const d of [pt, en]) assert.ok(d.nav.items.some((i) => i.id === PAGE_NAV_ID.herdr));
});
