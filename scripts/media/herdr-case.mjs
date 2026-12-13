// V5 · Esteira C (passo 3): prints do case Herdr, recortados, em AVIF/WebP.
//
// Uso:  node scripts/media/herdr-case.mjs
//
// Origem: 4 PNGs aprovados pelo usuário (candidatos 1–4 de docs/pesquisa/qa/herdr-case-prints.md).
// Só leitura da origem; a saída é só o recorte (nada fora dele sai do PNG original).
// Recortes em px do PNG original, medidos na folha de contato. Privacidade conferida por inspeção:
//   - 1: sem barra lateral (space "ReinoHub"), sem barra de abas e sem painel direito.
//   - 2 e 3: só o painel direito da esteira (sem terminal, sem barra lateral, sem caminho do usuário).
//   - 4: só o documento renderizado (sem barra lateral, sem caminho na barra de título, sem custo US$).
//
// Saída: public/media/herdr-case/<nome>-<largura>.{avif,webp}, sem metadado, nunca acima da largura
// do recorte, com orçamento de 300 KB por arquivo. Depois grava a chave herdrCase em
// lib/media-hashes.ts (só essa chave é acrescentada/atualizada; o resto do arquivo não muda).
import sharp from "sharp";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "public/media/herdr-case");
const hashesFile = path.join(root, "lib/media-hashes.ts");
const BUDGET = 300 * 1024;
const ORIGIN = "/Users/vitorperez/dev/herdr-space/.herdr/runs";

/** Os 4 prints aprovados. `crop` em px do PNG original. */
export const SHOTS = [
  {
    name: "conversa-limpa",
    file: `${ORIGIN}/implementar-conversa-limpa/shot-conversa-claro.png`,
    crop: { left: 283, top: 50, width: 1002, height: 962 },
    widths: [640, 1002],
  },
  {
    name: "esteira-carregada",
    file: `${ORIGIN}/implementar-esteiras-dir/r3-03-esteira-carregada.png`,
    crop: { left: 2257, top: 100, width: 751, height: 1727 },
    widths: [480, 751],
  },
  {
    name: "esteira-plano",
    file: `${ORIGIN}/implementar-esteiras-dir/01-esteira-plano.png`,
    crop: { left: 2257, top: 100, width: 751, height: 1727 },
    widths: [480, 751],
  },
  {
    name: "visualizador-mermaid",
    file: `${ORIGIN}/implementar-mermaid-visualizador/shots/s8-codigo.png`,
    crop: { left: 210, top: 62, width: 900, height: 658 },
    widths: [640, 900],
  },
];

async function exportShot({ name, file, crop, widths }) {
  const meta = await sharp(file).metadata();
  if (crop.left + crop.width > meta.width || crop.top + crop.height > meta.height) {
    throw new Error(`${name}: recorte fora da origem ${meta.width}×${meta.height}`);
  }
  const cropped = await sharp(file).extract(crop).png().toBuffer();
  const rows = [];
  for (const w of widths) {
    if (w > crop.width) throw new Error(`${name}: ${w}px passa do recorte (${crop.width}px)`);
    const base = sharp(cropped).resize({ width: w, kernel: "lanczos3" });
    for (const [ext, enc] of [
      ["avif", (s) => s.avif({ quality: 58, effort: 7, chromaSubsampling: "4:4:4" })],
      ["webp", (s) => s.webp({ quality: 74, effort: 6, smartSubsample: true })],
    ]) {
      const out = path.join(outDir, `${name}-${w}.${ext}`);
      const info = await enc(base.clone()).toFile(out);
      const { size } = await stat(out);
      if (size > BUDGET) throw new Error(`${out}: ${(size / 1024).toFixed(1)} KB > ${BUDGET / 1024} KB`);
      rows.push({ file: `${name}-${w}.${ext}`, w: info.width, h: info.height, kb: +(size / 1024).toFixed(1) });
    }
  }
  return rows;
}

/** Acrescenta/atualiza só a chave herdrCase em lib/media-hashes.ts. */
async function writeHerdrCaseHashes(rows) {
  const entries = {};
  for (const r of rows) {
    const buf = await readFile(path.join(outDir, r.file));
    entries[r.file] = createHash("sha256").update(buf).digest("hex").slice(0, 10);
  }
  const body = Object.entries(entries)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  "${k}": "${v}",`)
    .join("\n");
  const block = `export const herdrCase: Readonly<Record<string, string>> = {\n${body}\n};\n`;
  let src = await readFile(hashesFile, "utf8");
  const re = /export const herdrCase: Readonly<Record<string, string>> = \{[\s\S]*?\n\};\n/;
  src = re.test(src) ? src.replace(re, block) : `${src.trimEnd()}\n\n${block}`;
  await writeFile(hashesFile, src);
  return entries;
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const all = [];
  for (const s of SHOTS) all.push(...(await exportShot(s)));
  console.table(all);
  const hashes = await writeHerdrCaseHashes(all);
  console.table(hashes);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
