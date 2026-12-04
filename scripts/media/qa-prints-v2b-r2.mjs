// V2b r2 — prints antes/depois (200% = pixels do arquivo de 1140 ampliados 2×) sobre rio-950 → docs/pesquisa/qa/v2b/r2-*.png
// "Antes" = figure-full-1140.avif do commit da8b024 (V2b r1), lido do git; "depois" = o publicado. Uso: node scripts/media/qa-prints-v2b-r2.mjs
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const qa = path.join(root, "docs/pesquisa/qa/v2b");
await mkdir(qa, { recursive: true });
const BEFORE_COMMIT = "da8b024";
const onRio = async (buf) => { const { width: w, height: h } = await sharp(buf).metadata();
  const bg = await sharp({ create: { width: w, height: h, channels: 3, background: "#14110D" } }).png().toBuffer();
  return sharp(bg).composite([{ input: await sharp(buf).png().toBuffer() }]).png().toBuffer(); };
const before = await onRio(execFileSync("git", ["show", `${BEFORE_COMMIT}:public/media/hero/figure-full-1140.avif`], { cwd: root, maxBuffer: 1 << 28 }));
const after = await onRio(path.join(root, "public/media/hero/figure-full-1140.avif"));
const k = 1140 / 1296; // foto original → figure-full-1140 (crop em left 505, top 1126)
const toFig = ([x, y]) => [Math.round((x - 505) * k), Math.round((y - 1126) * k)];
const items = { olho: [[1148, 1404], 150, 80], manga: [[1501, 2470], 90, 90], mancha1: [[1037, 3138], 90, 90], mancha2: [[922, 3509], 90, 90] };
for (const [name, [c, hw, hh]] of Object.entries(items)) {
  const [fx, fy] = toFig(c);
  const box = { left: fx - hw, top: fy - hh, width: hw * 2, height: hh * 2 };
  const a = await sharp(before).extract(box).resize({ width: hw * 4, kernel: "nearest" }).png().toBuffer();
  const b = await sharp(after).extract(box).resize({ width: hw * 4, kernel: "nearest" }).png().toBuffer();
  const W = hw * 4, H = hh * 4;
  await sharp({ create: { width: W * 2 + 12, height: H, channels: 3, background: "#ffffff" } }).composite([{ input: a, left: 0, top: 0 }, { input: b, left: W + 12, top: 0 }]).png().toFile(path.join(qa, `r2-${name}-antes-depois.png`));
}
await sharp(after).resize({ width: 380 }).toFile(path.join(qa, "r2-full-100.png"));
const wb = await onRio(path.join(root, "public/media/hero/figure-waist-1140.avif"));
await sharp(wb).resize({ width: 380 }).toFile(path.join(qa, "r2-waist-100.png"));
console.log("prints em docs/pesquisa/qa/v2b/r2-*.png");
