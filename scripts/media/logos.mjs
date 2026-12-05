// V2 · Mídia — logos e marcas compactas (direcao-v2.md §1.4; Reino Capital: §1.5, V11). Uso: node scripts/media/logos.mjs
// Requer os logos-fonte locais em docs/pesquisa/assets (docs/ é ignorado pelo git); sem eles o script falha alto.
import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (f) => path.join(root, "docs/pesquisa/assets", f);
const out = path.join(root, "public/media/logos");
await mkdir(out, { recursive: true });

const PAPEL = [0xf3, 0xec, 0xe0]; // papel-50

/** Pixels cinza/escuros (#181818) viram papel-50; o degradê colorido do "ia" fica. */
async function cloudiaInvert(file) {
  const { data, info } = await sharp(src(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (Math.max(r, g, b) - Math.min(r, g, b) < 40 && Math.max(r, g, b) < 140) {
      data[i] = PAPEL[0]; data[i + 1] = PAPEL[1]; data[i + 2] = PAPEL[2];
    }
  }
  return sharp(data, { raw: info });
}

/** Largura do símbolo: colunas até a primeira coluna totalmente transparente (o espaço antes da palavra). */
async function symbolWidth(img) {
  const { data, info } = await img.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let started = false;
  for (let x = 0; x < info.width; x++) {
    let any = false;
    for (let y = 0; y < info.height; y++) if (data[(y * info.width + x) * 4 + 3] > 24) { any = true; break; }
    if (any) started = true; else if (started) return x;
  }
  return info.width;
}

const webp = { quality: 90, alphaQuality: 100, effort: 6 };
const jobs = [];
const save = async (name, img, h, crop) => {
  let p = img;
  if (crop) p = p.extract(crop);
  const buf = await p.png().toBuffer();
  let s = sharp(buf);
  const m = await sharp(buf).metadata();
  if (m.height > h) s = s.resize({ height: h, kernel: "lanczos3" }); // nunca amplia
  const res = await s.webp(webp).toFile(path.join(out, name));
  jobs.push({ name, w: res.width, h: res.height, kb: (res.size / 1024).toFixed(1) });
};

await save("allstacks.webp", sharp(src("allstacks-logo.webp")), 48);
await save("allstacks-mark.webp", sharp(src("allstacks-logo.webp")), 48, { left: 0, top: 0, width: 118, height: 115 });

const estocaTrim = await sharp(src("estoca-logo-white.png")).trim().png().toBuffer();
await save("estoca.webp", sharp(estocaTrim), 48);

await save("cloudia.webp", await cloudiaInvert("cloudia-logo.png"), 48);
const cl = await cloudiaInvert("cloudia-logo.png");
await save("cloudia-mark.webp", cl, 48, { left: 0, top: 0, width: await symbolWidth(cl), height: 52 });

await save("wasion.webp", sharp(src("wasion-logo.png")), 46);
const wa = sharp(src("wasion-logo.png"));
await save("wasion-mark.webp", wa, 46, { left: 0, top: 0, width: await symbolWidth(wa), height: 46 });

// Reino Capital (§1.5): SVG oficial de cor única no ouro #E3AC21, sem recolorir e sem versão invertida
// (9,13:1 sobre rio-950). Recorte pelo viewBox; rasteriza a 4× da altura final e reduz (borda limpa).
const reinoSvg = await readFile(src("reino-logo.svg"), "utf8");
const reinoAt = (vb) => {
  const [, , w, h] = vb.split(" ").map(Number);
  const svg = reinoSvg.replace(/viewBox="[^"]*"/, `viewBox="${vb}" width="${Math.round((w * 192) / h)}" height="192"`);
  if (svg === reinoSvg) throw new Error("reino-logo.svg sem viewBox: o recorte não foi aplicado");
  return sharp(Buffer.from(svg));
};
await save("reino.webp", reinoAt("90 431 926 218"), 48);
await save("reino-mark.webp", reinoAt("90 431 222 218"), 48);

console.table(jobs);
// V13: no fim, lib/media-hashes.ts é regravado (?v=<hash> nas URLs; arquivo regravado com o mesmo nome → URL nova).
await writeMediaHashes();
