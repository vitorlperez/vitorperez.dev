// V8 · Caso real do Herdr (#fluxo): prints do Herdr REDIGIDOS, em AVIF/WebP.
//
// Uso:  node scripts/media/herdr-prints.mjs
//
// Redação (o recorte é a redação: nada fora dele sai do PNG original):
//   - rodada-01 (15:16): só o painel do piloto + a tripulação. Corta fora a barra de menus do macOS,
//     a barra de abas, a barra lateral de Spaces (nomes de outros projetos) e a barra de status de baixo.
//   - rodada-02 (20:16): só o painel da tripulação à direita (a conversa do centro é assunto pessoal).
//   O custo em US$ fica visível (autorizado pelo usuário).
// "Antes" e "depois" do site: scripts/media/herdr-depois.mjs (usa o exportShot daqui).
//
// Saída: public/media/herdr/<nome>-<largura>.{avif,webp}, sem metadado (o sharp não copia
// EXIF/ICC/XMP sem .withMetadata()), nunca acima da largura de origem. Falha se um arquivo passar
// do orçamento (BUDGET).
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "public/media/herdr");
const src = (p) => path.join(root, p);
const BUDGET = 120 * 1024;

/** Recortes em px do PNG 1920×1080. */
export const SHOTS = [
  {
    name: "rodada-01",
    file: "docs/pesquisa/assets/herdr/herdr-rodada-v2-01.png",
    crop: { left: 276, top: 80, width: 1644, height: 968 },
    widths: [822, 1240, 1644],
  },
  {
    name: "rodada-02-tripulacao",
    file: "docs/pesquisa/assets/herdr/herdr-rodada-v2-02.png",
    crop: { left: 1537, top: 80, width: 383, height: 968 },
    widths: [383],
  },
];

export async function exportShot({ name, input, widths }, dir = outDir) {
  await mkdir(dir, { recursive: true });
  const meta = await sharp(input).metadata();
  const rows = [];
  for (const w of widths) {
    if (w > meta.width) throw new Error(`${name}: ${w}px passa da origem (${meta.width}px)`);
    const base = sharp(input).resize({ width: w, kernel: "lanczos3" });
    for (const [ext, enc] of [
      ["avif", (s) => s.avif({ quality: 58, effort: 7, chromaSubsampling: "4:4:4" })],
      ["webp", (s) => s.webp({ quality: 74, effort: 6, smartSubsample: true })],
    ]) {
      const out = path.join(dir, `${name}-${w}.${ext}`);
      const info = await enc(base.clone()).toFile(out);
      const { size } = await stat(out);
      if (size > BUDGET) throw new Error(`${out}: ${(size / 1024).toFixed(1)} KB > ${BUDGET / 1024} KB`);
      rows.push({ file: path.relative(root, out), w: info.width, h: info.height, kb: +(size / 1024).toFixed(1) });
    }
  }
  return rows;
}

async function main() {
  const all = [];
  for (const s of SHOTS) {
    const input = s.crop ? await sharp(src(s.file)).extract(s.crop).png().toBuffer() : src(s.file);
    all.push(...(await exportShot({ name: s.name, input, widths: s.widths })));
  }
  console.table(all);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
