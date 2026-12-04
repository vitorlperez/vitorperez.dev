// V2b — prints de verificação do retrato em alta (1140) sobre rio-950 → docs/pesquisa/qa/v2b/. Uso: node scripts/media/qa-prints-v2b.mjs
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const qa = path.join(root, "docs/pesquisa/qa/v2b");
const hero = path.join(root, "public/media/hero");
await mkdir(qa, { recursive: true });
const onRio = async (f) => { const { width: w, height: h } = await sharp(f).metadata();
  const bg = await sharp({ create: { width: w, height: h, channels: 3, background: "#14110D" } }).png().toBuffer();
  return sharp(bg).composite([{ input: await sharp(f).png().toBuffer() }]).png().toBuffer(); };
const full = await onRio(path.join(hero, "figure-full-1140.avif"));
const waist = await onRio(path.join(hero, "figure-waist-1140.avif"));
await sharp(full).resize({ width: 380 }).toFile(path.join(qa, "full-100.png"));
await sharp(waist).resize({ width: 380 }).toFile(path.join(qa, "waist-100.png"));
// "200%" = 2 px de tela por px CSS de 380 → o arquivo de 760 mostrado 1:1
await sharp(full).resize({ width: 760 }).toFile(path.join(qa, "full-200.png"));
// detalhes no 1140 (1:1 = 300% de um retrato de 380 css)
await sharp(full).extract({ left: 180, top: 0, width: 780, height: 720 }).toFile(path.join(qa, "full-cabeca.png"));
await sharp(full).extract({ left: 0, top: 1700, width: 1140, height: 856 }).toFile(path.join(qa, "full-pernas.png"));
await sharp(full).extract({ left: 0, top: 500, width: 1140, height: 900 }).toFile(path.join(qa, "full-ombros-torso.png"));
console.log("prints em docs/pesquisa/qa/v2b/");
