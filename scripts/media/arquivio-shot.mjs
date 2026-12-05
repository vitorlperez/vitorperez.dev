// V7 · Arquivio real — imagem de exemplo (direcao-v2 §4.4): print da cópia adaptada da UI real, no
// estado inicial da demo (pergunta de férias respondida, FONTES com 2 linhas, leitor no trecho), PT e EN.
//
// Uso:
//   1) Capturar e exportar (com `next dev` ou o `out/` servido em BASE, padrão http://localhost:3000):
//        PLAYWRIGHT_CORE=/caminho/node_modules/playwright-core [CHROME=/caminho/do/chrome] \
//        node scripts/media/arquivio-shot.mjs --capture [BASE]
//      O playwright-core NÃO é dependência do projeto (package.json congelado): aponte para uma cópia local.
//   2) Só exportar PNGs já capturados:  node scripts/media/arquivio-shot.mjs --from <pt.png> <en.png>
//
// Saída: public/media/arquivio/exemplo-{pt,en}-{800,1600}.{avif,webp} (16:10, sem metadado: o sharp
// não copia EXIF/ICC/XMP sem .withMetadata()) e o PNG bruto em docs/pesquisa/qa/v7/captura-{lang}.png.
// Orçamento (§5): o maior arquivo ≤ 250 KB por idioma; o script falha se passar.
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "public/media/arquivio");
const qaDir = path.join(root, "docs/pesquisa/qa/v7");
const LANGS = ["pt", "en"];
const WIDTHS = [800, 1600];
const RATIO = 10 / 16;
const BUDGET = 250 * 1024;

async function capture(base) {
  const pwPath = process.env.PLAYWRIGHT_CORE;
  if (!pwPath) throw new Error("Defina PLAYWRIGHT_CORE com o caminho de um playwright-core local (veja o cabeçalho).");
  const { chromium } = await import(pathToFileURL(path.join(pwPath, "index.mjs")).href);
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const shots = {};
  try {
    for (const lang of LANGS) {
      // Janela de 1600px (§4.4) a 2x: a janela da demo (60rem) sai com ~1916px e é reduzida a 1600.
      const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce", colorScheme: "dark" });
      await page.goto(`${base}/${lang}#arquivio`, { waitUntil: "networkidle" });
      const frame = page.locator('#arquivio [data-brand="arquivio"]');
      await frame.scrollIntoViewIfNeeded();
      // Espera a demo montar (a casca real tem a aba ativa com aria-current) e o leitor abrir.
      await frame.locator('.primary-tab[aria-current="page"]').waitFor();
      await frame.locator(".file-viewer").waitFor();
      await page.evaluate(() => document.fonts.ready);
      // A moldura do site (fio superior em brand + rounded-window) não entra na imagem: sem isso a linha
      // y=0 sai verde-claro e as quinas recortadas, e o pôster vira um fio duplicado dentro da moldura.
      await frame.evaluate((el) => { el.style.border = "0"; el.style.borderRadius = "0"; });
      await page.mouse.move(0, 0);
      await page.waitForTimeout(400);
      shots[lang] = await frame.locator(":scope > div").screenshot({ animations: "disabled" });
      await page.close();
    }
  } finally {
    await browser.close();
  }
  return shots;
}

async function exportAll(shots) {
  await mkdir(outDir, { recursive: true });
  await mkdir(qaDir, { recursive: true });
  const report = [];
  for (const lang of LANGS) {
    const png = shots[lang];
    await sharp(png).png().toFile(path.join(qaDir, `captura-${lang}.png`));
    for (const w of WIDTHS) {
      const h = Math.round(w * RATIO);
      const base = sharp(png).resize({ width: w, height: h, fit: "cover", position: "top", kernel: "lanczos3" });
      const avif = path.join(outDir, `exemplo-${lang}-${w}.avif`);
      const webp = path.join(outDir, `exemplo-${lang}-${w}.webp`);
      await base.clone().avif({ quality: 60, effort: 8, chromaSubsampling: "4:4:4" }).toFile(avif);
      await base.clone().webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(webp);
      for (const file of [avif, webp]) {
        const { size } = await stat(file);
        report.push({ file: path.relative(root, file), kb: +(size / 1024).toFixed(1), w, h });
        if (size > BUDGET) throw new Error(`${path.basename(file)} passou do orçamento: ${size} B > ${BUDGET} B`);
      }
    }
  }
  console.table(report);
}

const [mode, ...args] = process.argv.slice(2);
if (mode === "--capture") {
  await exportAll(await capture(args[0] ?? "http://localhost:3000"));
} else if (mode === "--from" && args.length === 2) {
  const { readFile } = await import("node:fs/promises");
  await exportAll({ pt: await readFile(args[0]), en: await readFile(args[1]) });
} else {
  console.error("Uso: node scripts/media/arquivio-shot.mjs --capture [BASE]  |  --from <pt.png> <en.png>");
  process.exit(1);
}
// V13: no fim, lib/media-hashes.ts é regravado (?v=<hash> nas URLs; arquivo regravado com o mesmo nome → URL nova).
await writeMediaHashes();
