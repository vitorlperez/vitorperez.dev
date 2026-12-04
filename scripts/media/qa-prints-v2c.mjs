// V2c — prints lado a lado: foto 08 (esquerda, backup em docs/pesquisa/qa/v2c/backup-08) × foto 09 (direita, public/media/hero), cintura sobre rio-950.
// "100%" = DPR 1 na largura de exibição; "200%" = DPR 2 (o navegador amplia o arquivo de 470 px; o de 08 só reduz). 1440×900: 343 css px; 390: 276 css px.
// Uso: node scripts/media/qa-prints-v2c.mjs → docs/pesquisa/qa/v2c/lado-a-lado-*.png
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const qa = path.join(root, "docs/pesquisa/qa/v2c");
const A = path.join(qa, "backup-08/figure-waist-1140.avif"), B = path.join(root, "public/media/hero/figure-waist-1140.avif");
for (const [vp, css] of [["1440", 343], ["390", 276]]) for (const dpr of [1, 2]) {
  const w = css * dpr;
  const one = async (f) => { const img = await sharp(f).resize({ width: w, kernel: "lanczos3" }).png().toBuffer(); const { height: h } = await sharp(img).metadata();
    return sharp({ create: { width: w, height: h, channels: 3, background: "#14110D" } }).composite([{ input: img }]).png().toBuffer(); };
  const [a, b] = [await one(A), await one(B)];
  const { height: h } = await sharp(a).metadata();
  await sharp({ create: { width: w * 2 + 16, height: h, channels: 3, background: "#ffffff" } }).composite([{ input: a, left: 0, top: 0 }, { input: b, left: w + 16, top: 0 }]).png().toFile(path.join(qa, `lado-a-lado-${vp}-${dpr * 100}.png`));
}
console.log("ok");
