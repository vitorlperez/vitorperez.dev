// V15 · Cartões de compartilhamento (Open Graph / Twitter) por idioma → public/media/og/og-{pt,en}.png
// 1200×630, PNG em paleta (≤ 250 KB) sem metadado (o sharp regrava sem EXIF/XMP/ICC). Entram em lib/media-hashes.ts
// (?v=<hash>), como o resto de public/media.
//
// Texto: lido de content/site/<lang>/index.ts (hero.name, hero.role, hero.tagline, hero.current),
// a mesma copy em 1ª pessoa do hero. Não há texto de fato escrito aqui.
// Foto: o recorte atual do hero (public/media/hero/figure-waist-1140.webp, foto 08 com contorno liso),
// com o mesmo filtro e o mesmo fade da cintura do .hero-figure__img.
// Fonte: a Bricolage Grotesque latina do build (out/_next/static), por isso rode depois do build.
// Render: chrome-headless-shell do cache do Playwright (sem dependência nova no package.json).
//
// Uso: npm run build && node scripts/media/og.mjs
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = path.join(root, "public/media/og");
const W = 1200;
const H = 630;
const LANGS = ["pt", "en"];
/** Teto por cartão (gate Vercel: nada em public/ acima de 300 KB; alvo 250 KB). */
const OG_BUDGET = 250 * 1024;

// Tokens do tema (app/globals.css @theme). Repetidos aqui porque o cartão é renderizado fora do app.
const T = {
  rio950: "#14110D", rio800: "#27211B", linha700: "#3B332A",
  papel50: "#F3ECE0", papel300: "#BDB09B", barro400: "#E2A64B", marca900: "#3A2C15",
  allstacksMarca: "#8433FF", estocaMarca: "#0066FF", cloudiaMarca: "#256EFF", wasionMarca: "#2B78EC",
};

/** Lê um campo string do bloco `hero: { … }` do dicionário do idioma. */
async function heroCopy(lang) {
  const src = await readFile(path.join(root, `content/site/${lang}/index.ts`), "utf8");
  const block = src.slice(src.indexOf("\n  hero: {"));
  const field = (k) => {
    const m = block.match(new RegExp(`\\n    ${k}:\\s*\\n?\\s*"((?:[^"\\\\]|\\\\.)*)"`));
    if (!m) throw new Error(`og: hero.${k} não encontrado em content/site/${lang}/index.ts`);
    return JSON.parse(`"${m[1]}"`);
  };
  return { name: field("name"), role: field("role"), tagline: field("tagline"), current: field("current") };
}

/** A Bricolage latina (unicode-range U+0000-00FF) do CSS do build. */
async function bricolageLatin() {
  const chunks = path.join(root, "out/_next/static/chunks");
  if (!existsSync(chunks)) throw new Error("og: out/ não existe; rode `npm run build` antes");
  for (const f of (await readdir(chunks)).filter((x) => x.endsWith(".css"))) {
    const css = await readFile(path.join(chunks, f), "utf8");
    for (const face of css.match(/@font-face\{[^}]*\}/g) ?? []) {
      if (!/font-family:\s*"?Bricolage Grotesque"?;/.test(face) || !/unicode-range:U\+\?\?/.test(face)) continue;
      const url = face.match(/url\(([^)]+)\)/)[1];
      return path.resolve(chunks, url);
    }
  }
  throw new Error("og: @font-face latino da Bricolage não encontrado no CSS do build");
}

function chromeBin() {
  const cache = path.join(homedir(), "Library/Caches/ms-playwright");
  const dirs = existsSync(cache) ? execFileSync("ls", [cache]).toString().split("\n") : [];
  const shell = dirs.filter((d) => d.startsWith("chromium_headless_shell-")).sort().pop();
  if (!shell) throw new Error("og: chrome-headless-shell não encontrado (npx playwright install chromium-headless-shell)");
  const base = path.join(cache, shell);
  const arch = execFileSync("ls", [base]).toString().split("\n").find((d) => d.startsWith("chrome-headless-shell"));
  return path.join(base, arch, "chrome-headless-shell");
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function page({ name, role, tagline, current }, font, photo) {
  // Cortina do hero (H3′): as mesmas 7 faixas, borradas, numa elipse atrás da figura.
  const bands = [
    T.rio800, `color-mix(in srgb, ${T.allstacksMarca} 16%, transparent)`, T.marca900,
    `color-mix(in srgb, ${T.estocaMarca} 15%, transparent)`, `color-mix(in srgb, ${T.barro400} 22%, transparent)`,
    `color-mix(in srgb, ${T.cloudiaMarca} 17%, transparent)`, `color-mix(in srgb, ${T.wasionMarca} 14%, transparent)`,
  ];
  const stops = bands.map((c, i) => `${c} ${(i * 100) / 7}% ${((i + 1) * 100) / 7}%`).join(", ");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; src: url("${pathToFileURL(font)}") format("woff2"); font-weight: 200 800; font-stretch: 75% 100%; }
* { margin: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${T.rio950}; }
body { font-family: B, sans-serif; color: ${T.papel50}; position: relative; -webkit-font-smoothing: antialiased; }
.curtain { position: absolute; right: 0; bottom: 76px; width: 560px; height: 554px;
  mask-image: radial-gradient(ellipse 60% 70% at 50% 45%, #000 50%, transparent),
    linear-gradient(to right, transparent, #000 22%, #000 78%, transparent);
  mask-composite: intersect; overflow: hidden; }
.curtain i { position: absolute; inset: -40px; background: linear-gradient(90deg, ${stops}); filter: blur(40px); }
.fig { position: absolute; right: 84px; bottom: 76px; height: 520px; aspect-ratio: 1140 / 1750; overflow: hidden; }
.fig img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 100%;
  filter: saturate(0.85) contrast(1.06); mask-image: linear-gradient(to top, transparent, #000 24%); }
.floor { position: absolute; left: 80px; right: 0; bottom: 76px; height: 1px; background: ${T.linha700}; }
.copy { position: absolute; left: 80px; top: 92px; width: 620px; }
h1 { font-size: 112px; line-height: 0.92; font-weight: 700; font-stretch: 90%; font-variation-settings: 'opsz' 96;
  letter-spacing: -0.02em; }
p.lede { margin-top: 36px; font-size: 30px; line-height: 1.35; color: ${T.papel300}; text-wrap: pretty; }
p.lede b { font-weight: 400; color: ${T.papel50}; }
p.now { position: absolute; left: 80px; bottom: 30px; font-size: 22px; color: ${T.papel300};
  display: flex; align-items: center; gap: 12px; }
p.now::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: ${T.barro400}; }
</style></head><body>
<div class="curtain"><i></i></div>
<div class="fig"><img src="${pathToFileURL(photo)}" alt=""></div>
<span class="floor"></span>
<div class="copy"><h1>${esc(name)}</h1><p class="lede"><b>${esc(role)}.</b> ${esc(tagline)}</p></div>
<p class="now">${esc(current)}</p>
</body></html>`;
}

const font = await bricolageLatin();
const photo = path.join(root, "public/media/hero/figure-waist-1140.webp");
const chrome = chromeBin();
const tmp = await mkdtemp(path.join(tmpdir(), "og-"));
await mkdir(OUT_DIR, { recursive: true });
try {
  for (const lang of LANGS) {
    const html = path.join(tmp, `og-${lang}.html`);
    const shot = path.join(tmp, `og-${lang}-raw.png`);
    await writeFile(html, page(await heroCopy(lang), font, photo));
    execFileSync(chrome, [
      "--headless", "--hide-scrollbars", "--force-device-scale-factor=1", `--window-size=${W},${H}`,
      "--allow-file-access-from-files", "--virtual-time-budget=4000", `--screenshot=${shot}`, pathToFileURL(html).href,
    ], { stdio: "ignore" });
    const out = path.join(OUT_DIR, `og-${lang}.png`);
    // Regravado pelo sharp: sem EXIF/XMP/ICC (o padrão do sharp não copia metadado).
    // PNG em paleta de 256 cores (quality 100, dither leve): ~100 KB contra ~313 KB do truecolor, texto
    // igual de nítido; o gate do Vercel reprova arquivo de public/ acima de 300 KB (alvo ≤ 250 KB).
    const info = await sharp(shot)
      .resize(W, H, { fit: "fill" })
      .png({ compressionLevel: 9, palette: true, quality: 100, colors: 256, dither: 1, effort: 10 })
      .toFile(out);
    if (info.size > OG_BUDGET) throw new Error(`og: ${path.relative(root, out)} tem ${info.size} B (> ${OG_BUDGET} B)`);
    console.log(`og: ${path.relative(root, out)} ${info.width}×${info.height} ${info.size} B`);
  }
} finally {
  await rm(tmp, { recursive: true, force: true });
}
await writeMediaHashes();
