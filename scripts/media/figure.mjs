// V2 · Mídia — figura do hero (direcao-v2.md §2.2). Uso: node scripts/media/figure.mjs [--plan=A|B1]
// Requer os insumos locais em docs/pesquisa/assets (docs/ é ignorado pelo git de propósito: a foto tem convidados).
// Sem eles o script falha alto (exit 1), sem gravar saída parcial.
// Plano A grava em docs/pesquisa/qa/v2/planA (nunca em public/); B1 grava em public/media/hero.
// 1) Vision (portrait-cutout.swift) gera a máscara só da instância do rosto (333,430).
// 2) Pós-processo: erode 2px, suaviza ~1,5px, descontamina a borda (2px) puxando a cor para o tom do terno.
// 3) Recorta full (380×852) e waist (380×550) da MESMA máscara; exporta 190/380 em AVIF e WebP com alfa.
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { applyFixes } from "./figure-fixes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PHOTO = path.join(root, "docs/pesquisa/assets/instagram/06-terno-noite-a.jpg");
const plan = (process.argv.find((a) => a.startsWith("--plan=")) ?? "--plan=B1").slice(7);
if (!["A", "B1"].includes(plan)) {
  console.error(`--plan inválido: "${plan}". Use A (Vision puro, só para comparação) ou B1.`);
  process.exit(2);
}
const OUT = plan === "A" ? path.join(root, "docs/pesquisa/qa/v2/planA") : path.join(root, "public/media/hero");
const FACE = [333, 430];
const CROPS = {
  full: { left: 148, top: 330, width: 380, height: 852 },
  waist: { left: 148, top: 330, width: 380, height: 550 },
};
await mkdir(OUT, { recursive: true });

const tmp = await mkdtemp(path.join(tmpdir(), "figure-"));
const maskFile = path.join(tmp, "mask.png");
try {
  execFileSync("swift", [path.join(root, "scripts/media/portrait-cutout.swift"), PHOTO, maskFile, String(FACE[0]), String(FACE[1])], { stdio: ["ignore", "inherit", "inherit"] });

  const { data: rgb, info } = await sharp(PHOTO).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  let mask = new Uint8Array(await sharp(maskFile).extractChannel(0).raw().toBuffer());

  /** Mínimo numa janela (2r+1)² — erosão; separável. */
  function erode(m, r) {
    const t = new Uint8Array(m.length), o = new Uint8Array(m.length);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let v = 255; for (let k = -r; k <= r; k++) { const xx = Math.min(W - 1, Math.max(0, x + k)); v = Math.min(v, m[y * W + xx]); } t[y * W + x] = v;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let v = 255; for (let k = -r; k <= r; k++) { const yy = Math.min(H - 1, Math.max(0, y + k)); v = Math.min(v, t[yy * W + x]); } o[y * W + x] = v;
    }
    return o;
  }
  const blurGray = async (m, sigma) => new Uint8Array(await sharp(Buffer.from(m), { raw: { width: W, height: H, channels: 1 } }).blur(sigma).extractChannel(0).raw().toBuffer());

  // Correções manuais (B1) entram antes do pós-processo; no plano A é identidade.
  mask = await applyFixes(plan, mask, W, H);

  // 1) erode 2px + suaviza ~1,5px
  const soft = await blurGray(erode(mask, 2), 0.8);

  // 2) descontaminação: cor "de dentro" estendida para fora (convolução normalizada), aplicada na faixa de 2px da borda
  const deep = erode(mask, 4);
  const pm = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) for (let c = 0; c < 3; c++) pm[i * 3 + c] = (rgb[i * 3 + c] * deep[i]) / 255;
  const blurRGB = async (buf, s) => new Uint8Array(await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).blur(s).raw().toBuffer());
  const num = await blurRGB(pm, 5);
  const den = await blurGray(deep, 5);
  const inner = erode(mask, 3); // fora da faixa de borda a cor original fica intacta
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const edge = 1 - inner[i] / 255; // 0 dentro, 1 na borda
    for (let c = 0; c < 3; c++) {
      const orig = rgb[i * 3 + c];
      const interior = den[i] > 8 ? Math.min(255, (num[i * 3 + c] * 255) / den[i]) : orig;
      out[i * 4 + c] = Math.round(orig * (1 - edge) + Math.min(orig, interior) * edge);
    }
    out[i * 4 + 3] = soft[i];
  }
  const cut = sharp(out, { raw: { width: W, height: H, channels: 4 } });
  const cutPng = await cut.png().toBuffer();
  if (process.env.FIGURE_DEBUG) await sharp(cutPng).toFile(process.env.FIGURE_DEBUG);

  const rows = [];
  for (const [name, box] of Object.entries(CROPS)) {
    const base = sharp(cutPng).extract(box);
    for (const w of [380, 190]) {
      const img = w === 380 ? base.clone() : base.clone().resize({ width: w, kernel: "lanczos3" });
      for (const [ext, opt] of [["avif", { quality: 55, effort: 6 }], ["webp", { quality: 78, alphaQuality: 90, effort: 6 }]]) {
        const f = path.join(OUT, `figure-${name}-${w}.${ext}`);
        const r = await img.clone()[ext](opt).toFile(f);
        rows.push({ file: path.relative(root, f), w: r.width, h: r.height, kb: +(r.size / 1024).toFixed(1) });
      }
    }
  }
  console.table(rows);
  console.log(`plano ${plan}`);
} finally {
  await rm(tmp, { recursive: true, force: true });
}
