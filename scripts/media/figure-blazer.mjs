// V2c — recorte da CINTURA para cima da foto 09 (blazer preto), mesmo pipeline da V2b: Vision → máscara só do rosto →
// erode + curva de nitidez + descontaminação da borda → crop → AVIF/WebP com alfa. Só grava o `figure-waist-*`.
// Uso: node scripts/media/figure-blazer.mjs [--out=<pasta>]   (padrão: public/media/hero; use --out para testar sem sobrescrever)
// Insumo local (docs/ é ignorado pelo git): 09-blazer-preto-original.jpg, 899×1599. Falha alto (exit 1) sem gravar nada se faltar ou mudar de tamanho.
// A fonte é pequena: o recorte útil tem ~470 px de largura. NÃO há upscale: cada largura do nome vira min(largura, 470);
// os arquivos 760 e 1140 saem com 470 px de verdade (o `srcset` da V4 diz 760w/1140w — ver v2-estado.md, V2c).
// A saída não leva metadado (sharp remove EXIF/GPS por padrão).
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { access, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PHOTO = path.join(root, "docs/pesquisa/assets/instagram/09-blazer-preto-original.jpg");
const outArg = process.argv.find((a) => a.startsWith("--out="));
const OUT = outArg ? path.resolve(outArg.slice(6)) : path.join(root, "public/media/hero");
try { await access(PHOTO); } catch { console.error(`insumo ausente: ${path.relative(root, PHOTO)}. Nada foi gravado.`); process.exit(1); }
const { width: PW, height: PH } = await sharp(PHOTO).metadata();
if (PW !== 899 || PH !== 1599) { console.error(`insumo com dimensão inesperada ${PW}×${PH} (esperado 899×1599). Nada foi gravado.`); process.exit(1); }

const FACE = [527, 330];
// Mesma proporção do waist da V2b (380×630). Cabeça (topo ≈ y208) a ~16% da altura, como na 08; o corte cai logo abaixo do cinto.
const CROP = { left: Number(process.env.CROP_LEFT ?? 320), top: Number(process.env.CROP_TOP ?? 84), width: 470, height: 779 };
const WIDTHS = [1140, 760, 380]; // V13: 190 saiu (sem uso no Portrait.tsx)
await mkdir(OUT, { recursive: true });

const tmp = await mkdtemp(path.join(tmpdir(), "figure-blazer-"));
const maskFile = path.join(tmp, "mask.png");
try {
  execFileSync("swift", [path.join(root, "scripts/media/portrait-cutout.swift"), PHOTO, maskFile, String(FACE[0]), String(FACE[1])], { stdio: ["ignore", "inherit", "inherit"] });
  const { data: rgb, info } = await sharp(PHOTO).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const mask = new Uint8Array(await sharp(maskFile).extractChannel(0).raw().toBuffer());

  function erode(m, r) {
    const t = new Uint8Array(m.length), o = new Uint8Array(m.length);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 255; for (let k = -r; k <= r; k++) v = Math.min(v, m[y * W + Math.min(W - 1, Math.max(0, x + k))]); t[y * W + x] = v; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 255; for (let k = -r; k <= r; k++) v = Math.min(v, t[Math.min(H - 1, Math.max(0, y + k)) * W + x]); o[y * W + x] = v; }
    return o;
  }
  const blurGray = async (m, s) => new Uint8Array(await sharp(Buffer.from(m), { raw: { width: W, height: H, channels: 1 } }).blur(s).extractChannel(0).raw().toBuffer());
  const blurRGB = async (b, s) => new Uint8Array(await sharp(b, { raw: { width: W, height: H, channels: 3 } }).blur(s).raw().toBuffer());

  // Retoque (única mexida): a fresta entre o braço direito e o tronco (x 680–696, y 663–772 da foto) mostra o fundo — borda avermelhada, um pontinho
  // branco e uma folha verde. Pixels coloridos/claros demais para o blazer (preto-azulado) viram o tom do tecido vizinho e a máscara fecha o furo.
  {
    const [x0, y0, pw, ph] = [668, 650, 40, 140];
    const bad = new Uint8Array(pw * ph), keep = new Uint8Array(pw * ph);
    const px = (x, y) => (( y0 + y) * W + x0 + x) * 3;
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      const i = px(x, y), r = rgb[i], g = rgb[i + 1], b = rgb[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const inGap = x >= 12 && x <= 28; // x 680–696
      if (inGap && (mx > 70 || mx - mn > 22)) bad[y * pw + x] = 255;
    }
    const grow = async (m, s) => new Uint8Array(await sharp(Buffer.from(m), { raw: { width: pw, height: ph, channels: 1 } }).blur(s).extractChannel(0).raw().toBuffer());
    const g2 = (await grow(bad, 2.5)).map((v) => (v > 25 ? 255 : 0));
    for (let i = 0; i < pw * ph; i++) keep[i] = g2[i] ? 0 : 255;
    const num = new Uint8Array(await sharp(Buffer.from(Array.from({ length: pw * ph * 3 }, (_, k) => { const i = (k / 3) | 0, c = k % 3, yy = (i / pw) | 0, xx = i % pw; return (rgb[px(xx, yy) + c] * keep[i]) / 255; })), { raw: { width: pw, height: ph, channels: 3 } }).blur(5).raw().toBuffer());
    const den = await grow(keep, 5);
    const soft = await grow(g2, 1.2);
    let n = 0;
    for (let i = 0; i < pw * ph; i++) {
      if (!soft[i]) continue; n++;
      const yy = (i / pw) | 0, xx = i % pw, w = soft[i] / 255;
      for (let c = 0; c < 3; c++) {
        const fill = den[i] > 4 ? (num[i * 3 + c] * 255) / den[i] : 22;
        const j = px(xx, yy) + c; rgb[j] = Math.round(rgb[j] * (1 - w) + fill * w);
      }
      const mi = (y0 + yy) * W + x0 + xx; mask[mi] = Math.max(mask[mi], soft[i]);
    }
    console.log(`retoque da fresta do braço: ${n} px`);
  }
  // Foto pequena (S ≈ 1,35× a de 665 px): raios em px da fonte. Erode 1, blur 0,8×1,35, curva em torno de 50%.
  const softRaw = await blurGray(erode(mask, 1), 1.1);
  const soft = softRaw.map((v) => Math.round(255 * Math.min(1, Math.max(0, (v - 70) / 115))));
  // Descontaminação: cor "de dentro" estendida para a faixa de borda (preto sobre fundo escuro: puxa para o tom do blazer).
  const deep = erode(mask, 3);
  const pm = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) for (let c = 0; c < 3; c++) pm[i * 3 + c] = (rgb[i * 3 + c] * deep[i]) / 255;
  const num = await blurRGB(pm, 6), den = await blurGray(deep, 6);
  const inner = erode(mask, 2);
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const edge = 1 - inner[i] / 255;
    for (let c = 0; c < 3; c++) {
      const orig = rgb[i * 3 + c];
      const interior = den[i] > 8 ? Math.min(255, (num[i * 3 + c] * 255) / den[i]) : orig;
      out[i * 4 + c] = Math.round(orig * (1 - edge) + Math.min(orig, interior) * edge);
    }
    out[i * 4 + 3] = soft[i];
  }
  const cutPng = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  if (process.env.FIGURE_DEBUG) await sharp(cutPng).toFile(process.env.FIGURE_DEBUG);

  const base = sharp(cutPng).extract(CROP);
  const rows = [];
  for (const w of WIDTHS) {
    const real = Math.min(w, CROP.width); // sem upscale
    const img = base.clone().resize({ width: real, kernel: "lanczos3" });
    for (const [ext, opt] of [["avif", { quality: w >= 760 ? 60 : 68, effort: 6 }], ["webp", { quality: 82, alphaQuality: 92, effort: 6 }]]) {
      const f = path.join(OUT, `figure-waist-${w}.${ext}`);
      const r = await img.clone()[ext](opt).toFile(f);
      rows.push({ file: path.relative(root, f), w: r.width, h: r.height, kb: +(r.size / 1024).toFixed(1) });
    }
  }
  console.table(rows);
  // V13: no fim, lib/media-hashes.ts é regravado (?v=<hash> nas URLs; arquivo regravado com o mesmo nome → URL nova).
  if (!outArg) await writeMediaHashes();
} finally {
  await rm(tmp, { recursive: true, force: true });
}
