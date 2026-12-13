// V8 · Caso real do Herdr (#fluxo): prints do Herdr REDIGIDOS, em AVIF/WebP.
//
// Uso:  node scripts/media/herdr-prints.mjs
//
// Redação (o recorte é a redação: nada fora dele sai do PNG original):
//   - rodada-01 (15:16): só o painel do piloto + a tripulação. Corta fora a barra de menus do macOS,
//     a barra de abas, a barra lateral de Spaces (nomes de outros projetos) e a barra de status de baixo.
//   - rodada-02 (20:16): só o painel da tripulação à direita (a conversa do centro é assunto pessoal).
//   - rodada-01, r2 (revisão V8): retângulos opacos na cor do painel (rgb 17,23,32) sobre o comando
//     com o caminho absoluto da home do usuário e sobre o rodapé do Claude Code (modelo e cota do plano).
//   - r3 (decisão do usuário, 2026-12-13): custo (US$) e tokens mascarados em todos os prints. Mesmo
//     método: retângulos lisos na cor do fundo da região (painel do terminal 17,23,32; barra lateral
//     do Herdr 11,16,23). Dimensões e nomes de arquivo não mudam.
// "Antes" e "depois" do site: scripts/media/herdr-depois.mjs (usa o exportShot daqui).
//
// Saída: public/media/herdr/<nome>-<largura>.{avif,webp}, sem metadado (o sharp não copia
// EXIF/ICC/XMP sem .withMetadata()), nunca acima da largura de origem. Falha se um arquivo passar
// do orçamento (BUDGET).
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "public/media/herdr");
const src = (p) => path.join(root, p);
const BUDGET = 120 * 1024;
/** Fundo do painel do terminal no print (amostrado em 4 pontos). */
const PANEL = { r: 17, g: 23, b: 32 };
/** Fundo da barra lateral direita do Herdr (Tripulação), amostrado em 2026-12-13. */
const SIDE = { r: 11, g: 16, b: 23 };

/** Recortes em px do PNG 1920×1080. */
export const SHOTS = [
  {
    name: "rodada-01",
    file: "docs/pesquisa/assets/herdr/herdr-rodada-v2-01.png",
    crop: { left: 276, top: 80, width: 1644, height: 968 },
    // Coordenadas do PNG original (antes do recorte).
    redact: [
      { left: 316, top: 812, width: 1196, height: 56 }, // "$ mkdir -p <caminho absoluto>" (3 linhas)
      { left: 296, top: 984, width: 1216, height: 48 }, // "Opus 5.5 · 5h 7% · semana 68%" + "auto mode on…"
      { left: 1304, top: 86, width: 200, height: 20 }, // cabeçalho: "88M tok · US$ 36"
      { left: 396, top: 884, width: 304, height: 16 }, // "(16s · ↓ 1.4k tokens · …)"
      { left: 1676, top: 274, width: 220, height: 18, fill: SIDE }, // piloto: "88M tok" + "Renovar 150k"
      { left: 1680, top: 370, width: 130, height: 18, fill: SIDE }, // verificador-vercel: "572k tok"
      { left: 1684, top: 432, width: 120, height: 18, fill: SIDE }, // builder-front: "931k tok"
      { left: 1686, top: 494, width: 116, height: 18, fill: SIDE }, // diretor-criativo: "12M tok"
      { left: 1548, top: 1021, width: 192, height: 16, fill: SIDE }, // "Tripulação agora: 23M tok · US$ 12"
    ],
    widths: [822, 1240, 1644],
  },
  {
    name: "rodada-02-tripulacao",
    file: "docs/pesquisa/assets/herdr/herdr-rodada-v2-02.png",
    crop: { left: 1537, top: 80, width: 383, height: 968 },
    redact: [
      { left: 1676, top: 274, width: 220, height: 18, fill: SIDE }, // piloto: "320M tok" + "Renovar 271k"
      { left: 1690, top: 370, width: 110, height: 18, fill: SIDE }, // construção: "6.4M tok"
      { left: 1548, top: 1021, width: 192, height: 16, fill: SIDE }, // "Tripulação agora: 46M tok · US$ 17"
    ],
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
    let img = sharp(src(s.file));
    if (s.redact) {
      const fill = (r) => ({ input: { create: { width: r.width, height: r.height, channels: 3, background: r.fill ?? PANEL } }, left: r.left, top: r.top });
      img = sharp(await img.composite(s.redact.map(fill)).png().toBuffer());
    }
    const input = s.crop ? await img.extract(s.crop).png().toBuffer() : await img.png().toBuffer();
    all.push(...(await exportShot({ name: s.name, input, widths: s.widths })));
  }
  console.table(all);
  // V13: no fim, lib/media-hashes.ts é regravado (?v=<hash> nas URLs; arquivo regravado com o mesmo nome → URL nova).
  await writeMediaHashes();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
