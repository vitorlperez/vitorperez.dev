// V2 · Mídia — prints de verificação sobre rio-950 (100% e 200%) → docs/pesquisa/qa/v2/. Uso: node scripts/media/qa-prints.mjs [planA-]
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const qa = path.join(root, "docs/pesquisa/qa/v2");
const logos = path.join(root, "public/media/logos");
const RIO = "#14110D";
await mkdir(qa, { recursive: true });
const tag = process.argv[2] ?? "";
// Prefixo "planA-" lê o recorte do plano A (docs/pesquisa/qa/v2/planA); sem prefixo lê o publicado.
const hero = tag ? path.join(qa, "planA") : path.join(root, "public/media/hero");

const onRio = async (input, w, h, pad = 0) => {
  const bg = sharp({ create: { width: w + pad * 2, height: h + pad * 2, channels: 3, background: RIO } }).png().toBuffer();
  return sharp(await bg).composite([{ input: await sharp(input).png().toBuffer(), left: pad, top: pad }]).png();
};

for (const name of ["full", "waist"]) {
  const file = path.join(hero, `figure-${name}-380.avif`);
  const { width, height } = await sharp(file).metadata();
  const base = await onRio(file, width, height);
  const buf = await base.toBuffer();
  await sharp(buf).toFile(path.join(qa, `${tag}figure-${name}-100.png`));
  await sharp(buf).resize({ width: width * 2, kernel: "nearest" }).toFile(path.join(qa, `${tag}figure-${name}-200.png`));
}
// Detalhes a 200% (cabeça e pernas), só do recorte inteiro
{
  const buf = await (await onRio(path.join(hero, "figure-full-380.avif"), 380, 852)).toBuffer();
  await sharp(buf).extract({ left: 60, top: 0, width: 260, height: 240 }).resize({ width: 520, kernel: "nearest" }).toFile(path.join(qa, `${tag}figure-full-200-cabeca.png`));
  await sharp(buf).extract({ left: 0, top: 560, width: 380, height: 292 }).resize({ width: 760, kernel: "nearest" }).toFile(path.join(qa, `${tag}figure-full-200-pernas.png`));
}
if (!tag) {
  // Logos e marcas sobre rio-950, a 100% e 200%
  const names = ["allstacks", "allstacks-mark", "estoca", "cloudia", "cloudia-mark", "wasion", "wasion-mark"];
  const tint = { estoca: "#4DB8F5", wasion: "#8FA9C9" }; // modo "mask": pintado com o tom de tela
  const cells = [];
  let y = 16, maxW = 0;
  for (const n of names) {
    const f = path.join(logos, `${n}.webp`);
    const m = await sharp(f).metadata();
    let input = await sharp(f).png().toBuffer();
    const base = n.replace("-mark", "");
    if (tint[base]) {
      const alpha = await sharp(f).extractChannel(3).toBuffer();
      const flat = await sharp({ create: { width: m.width, height: m.height, channels: 3, background: tint[base] } }).joinChannel(alpha).png().toBuffer();
      input = flat;
    }
    cells.push({ input, left: 16, top: y });
    y += m.height + 16; maxW = Math.max(maxW, m.width);
  }
  const sheet = await sharp({ create: { width: maxW + 32, height: y, channels: 3, background: RIO } }).composite(cells).png().toBuffer();
  await sharp(sheet).toFile(path.join(qa, "logos-100.png"));
  await sharp(sheet).resize({ width: (maxW + 32) * 2, kernel: "nearest" }).toFile(path.join(qa, "logos-200.png"));
}
console.log("prints em docs/pesquisa/qa/v2/");
