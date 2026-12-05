// V9 · YouTube em #curiosidades — thumbs e logotipo do canal, self-hosted e sem metadado.
// Uso: CD_ROOT="/caminho/para/pasta-fonte" node scripts/media/youtube-thumbs.mjs
// A pasta-fonte é só LIDA: o script nunca escreve fora de public/media/youtube.
// O sharp não copia EXIF/ICC/XMP a menos que se peça `withMetadata`, e aqui não se pede.
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CD = process.env.CD_ROOT;
if (!CD) {
  console.error(
    'youtube-thumbs: defina CD_ROOT com a pasta pasta-fonte (a que contém canal-terror-regras/).\n' +
      '  Ex.: CD_ROOT="/caminho/para/pasta-fonte" node scripts/media/youtube-thumbs.mjs',
  );
  process.exit(1);
}
const RPD = path.join(CD, "canal-terror-regras");
if (!(await stat(RPD).catch(() => null))?.isDirectory()) {
  console.error(`youtube-thumbs: não achei ${RPD}. CD_ROOT deve apontar para a pasta que contém canal-terror-regras/.`);
  process.exit(1);
}
const out = path.join(root, "public/media/youtube");
await mkdir(out, { recursive: true });

/** name: arquivo de saída · src: thumb/capa local do CD · widths: 1× e 2× do tamanho exibido. */
const jobs = [
  // Longos 16:9 (thumb.png 1280×720 do render de cada episódio).
  { name: "ep09-nao-desca", src: "episodios/09-pai-antes-do-carro/render/thumb.png", widths: [480, 960] },
  { name: "ep10-nao-concorde", src: "episodios/10-grito-as-3h/render/thumb.png", widths: [480, 960] },
  // Shorts 9:16 (capa 1080×1920 usada no upload).
  { name: "short-nao-vista", src: "episodios/08-sabado-de-escola/shorts/capa-nao-vista-o-uniforme.png", widths: [300, 600] },
  { name: "short-saia-da-cozinha", src: "shorts-originais/03-micro-ondas/short_capa.png", widths: [300, 600] },
];

const results = [];
for (const j of jobs) {
  const input = path.join(RPD, j.src);
  for (const w of j.widths) {
    const base = sharp(input).resize({ width: w });
    const a = path.join(out, `${j.name}-${w}.avif`);
    const b = path.join(out, `${j.name}-${w}.webp`);
    await base.clone().avif({ quality: 52, effort: 6 }).toFile(a);
    const info = await base.clone().webp({ quality: 74, effort: 6 }).toFile(b);
    results.push([path.basename(a), info.width, info.height, (await stat(a)).size], [path.basename(b), info.width, info.height, (await stat(b)).size]);
  }
}

// Logotipo (porta + "REGRAS PARA DORMIR", gerado pelo motor do canal): recorta a margem transparente.
// Exibido com 160 CSS px de largura; 1× e 2×, com alfa.
const logo = await sharp(path.join(RPD, "canal/logo_transparente.png")).trim({ threshold: 1 }).png().toBuffer();
for (const w of [160, 320]) {
  const base = sharp(logo).resize({ width: w });
  const a = path.join(out, `logo-${w}.avif`);
  const b = path.join(out, `logo-${w}.webp`);
  await base.clone().avif({ quality: 70, effort: 6 }).toFile(a);
  const info = await base.clone().webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(b);
  results.push([path.basename(a), info.width, info.height, (await stat(a)).size], [path.basename(b), info.width, info.height, (await stat(b)).size]);
}

for (const [f, w, h, s] of results) console.log(`${f.padEnd(34)} ${w}×${h}  ${s} B`);
// V13: no fim, lib/media-hashes.ts é regravado (?v=<hash> nas URLs; arquivo regravado com o mesmo nome → URL nova).
await writeMediaHashes();
