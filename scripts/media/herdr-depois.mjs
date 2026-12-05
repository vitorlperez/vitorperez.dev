// V8 · Caso real do Herdr: captura a 1ª tela do site (PT e EN, 1440×900 e 390×844) e exporta
// AVIF/WebP sem metadado em public/media/herdr/<prefixo>-<lang>-<1440|390>-<largura>.{avif,webp}.
//
// Uso (servir um build estático, ex.: `npx serve out` ou o servidor do relatório):
//   PLAYWRIGHT_CORE=/caminho/node_modules/playwright-core [CHROME=/caminho/do/chrome] \
//   node scripts/media/herdr-depois.mjs <BASE> [--prefix=depois] [--only=en-390,pt-1440]
//
// "depois": o build da master depois da foto nova do hero (1d9e59b). "antes": o build do commit
// b4c6f61 (último antes da v2), com --prefix=antes. Os prints de docs/pesquisa/refs/v2/antes vinham
// do `next dev` (com o selo "N" no canto) e não havia EN em 390; o procedimento é o mesmo.
// O mesmo procedimento dos prints "antes" (capturar-site-antes-v2): viewport exato, escala 1,
// espera da carga + fontes + intro do hero, print só da viewport. O playwright-core NÃO é
// dependência do projeto (package.json congelado): aponte para uma cópia local.
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { exportShot } from "./herdr-prints.mjs";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const qaDir = path.join(root, "docs/pesquisa/qa/v8");
const VIEWPORTS = { 1440: { width: 1440, height: 900, widths: [720, 1440] }, 390: { width: 390, height: 844, widths: [390] } };
/** A intro do hero (H1′ + pergunta digitada) termina em ~4,8 s; 6 s dá folga. */
const SETTLE_MS = 6000;

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith("--"));
const prefix = args.find((a) => a.startsWith("--prefix="))?.slice(9) ?? "depois";
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
if (!base) throw new Error("Passe a BASE (ex.: http://localhost:4317).");
if (!/^[a-z]+$/.test(prefix)) throw new Error(`--prefix inválido: ${prefix}`);

const pwPath = process.env.PLAYWRIGHT_CORE;
if (!pwPath) throw new Error("Defina PLAYWRIGHT_CORE com o caminho de um playwright-core local.");
const { chromium } = await import(pathToFileURL(path.join(pwPath, "index.mjs")).href);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
await mkdir(qaDir, { recursive: true });
const rows = [];
try {
  for (const lang of ["pt", "en"]) {
    for (const [vw, v] of Object.entries(VIEWPORTS)) {
      if (only && !only.includes(`${lang}-${vw}`)) continue;
      const page = await browser.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: 1, colorScheme: "dark" });
      await page.goto(`${base}/${lang}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(SETTLE_MS);
      const png = await page.screenshot({ animations: "disabled" });
      await writeFile(path.join(qaDir, `${prefix}-${lang}-${vw}.png`), png);
      rows.push(...(await exportShot({ name: `${prefix}-${lang}-${vw}`, input: png, widths: v.widths })));
      await page.close();
    }
  }
} finally {
  await browser.close();
}
console.table(rows);
// V13: no fim, lib/media-hashes.ts é regravado (?v=<hash> nas URLs; arquivo regravado com o mesmo nome → URL nova).
await writeMediaHashes();
