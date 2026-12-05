// V2 · Mídia — figura do hero (direcao-v2.md §2.2). Uso: node scripts/media/figure.mjs [--plan=A|B1]
// Requer os insumos locais em docs/pesquisa/assets (docs/ é ignorado pelo git de propósito: a foto tem convidados).
// Sem eles o script falha alto (exit 1), sem gravar saída parcial.
// Plano A grava em docs/pesquisa/qa/v2/planA (nunca em public/); B1 grava em public/media/hero.
// 1) Vision (portrait-cutout.swift) gera a máscara só da instância do rosto (333,430).
// 2) Pós-processo: erode 2px, suaviza ~1,5px, descontamina a borda (2px) puxando a cor para o tom do terno.
// 3) Recorta a cintura para cima (waist, proporção 380×630) da máscara; exporta 1140/760/380 em AVIF e WebP com alfa.
//    V13: o recorte full (corpo inteiro) e a largura 190 saíram: o site não os usa (Portrait.tsx) e eram arquivos órfãos.
// V2b: insumo = original 2268×4032 (08-terno-noite-original.jpg, escala S = 2268/665 ≈ 3,41× da antiga 06). Coordenadas, raios e polígono
// ficam em unidades da foto de 665 px e são multiplicados por S. A saída NÃO leva metadado (sharp remove EXIF/GPS por padrão; verificado no QA).
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { access, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { applyFixes, dropYellowSlivers, HEAD_BOX } from "./figure-fixes.mjs";
import { retouch } from "./figure-retouch.mjs";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PHOTO = path.join(root, "docs/pesquisa/assets/instagram/08-terno-noite-original.jpg");
const plan = (process.argv.find((a) => a.startsWith("--plan=")) ?? "--plan=B1").slice(7);
if (!["A", "B1"].includes(plan)) {
  console.error(`--plan inválido: "${plan}". Use A (Vision puro, só para comparação) ou B1.`);
  process.exit(2);
}
const OUT = plan === "A" ? path.join(root, "docs/pesquisa/qa/v2/planA") : path.join(root, "public/media/hero");
try { await access(PHOTO); } catch { console.error(`insumo ausente: ${path.relative(root, PHOTO)} (a foto-fonte não é versionada). Nada foi gravado.`); process.exit(1); }
const { width: PW, height: PH } = await sharp(PHOTO).metadata();
if (PW !== 2268 || PH !== 4032) { console.error(`insumo com dimensão inesperada ${PW}×${PH} (esperado 2268×4032). Nada foi gravado.`); process.exit(1); }
const S = PW / 665; // escala sobre as coordenadas da foto antiga (665×1182)
const sc = (v) => Math.round(v * S);
const FACE = [sc(333), sc(430)]; // ≈ (1136,1466)
const CROPS = {
  // V2b r2: a cintura ganha folga acima da cabeça (topo da cabeça ≈ y 350 na foto de 665 px): 100 px de margem em vez de 20.
  waist: { left: sc(148), top: sc(250), width: sc(380), height: sc(630) },
};
const WIDTHS = [1140, 760, 380];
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
  if (plan !== "A") { const r = await dropYellowSlivers(mask, rgb, W, H, S); mask = r.mask; console.log(`fatias amarelas removidas (px): ${r.n}`); }
  // V2e: dropLamp (palha por cor) saiu do fluxo: a curva do crânio já é o corte, e picotar a máscara por cor dentro dela abria os dentes que o usuário viu. A folga de palha/fundo de ≤3 px junto da curva é recolorida com o cabelo (faixa de borda, abaixo).

  // V2b r2: retoque leve (olho vermelho, ponto da manga, poeira) — só no plano B1; muda `rgb` e fecha o furo da manga na máscara.
  if (plan !== "A") console.log("retoque", JSON.stringify(await retouch(rgb, mask, W)));
  // 1) erode 2px (da foto antiga) + suaviza ~1,5px; raios escalados por S
  // V2b: a máscara do Vision vem de um buffer pequeno e chega mole; uma curva em torno de 50% estreita a transição (borda nítida, sem serrilhar).
  // V2d: dentro de HEAD_BOX o erode é de 1 px (o de 7 px comia o cabelo); fora, o de sempre.
  const er = erode(mask, sc(2));
  if (plan !== "A") { const er1 = erode(mask, 1), [bx0, by0, bx1, by1] = HEAD_BOX; for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) er[y * W + x] = er1[y * W + x]; }
  const softRaw = await blurGray(er, 0.8 * S);
  const soft = softRaw.map((v) => Math.round(255 * Math.min(1, Math.max(0, (v - 70) / 115))));
  // V2e: na cabeça o feather é de ~2 px na resolução de origem (sigma 1,6, mesma curva): a curva do crânio fica nítida e lisa; fora dela, o de sempre.
  const [hx0, hy0, hx1, hy1] = HEAD_BOX;
  if (plan !== "A") {
    const softH = await blurGray(er, 1.6);
    for (let y = hy0; y < hy1; y++) for (let x = hx0; x < hx1; x++) soft[y * W + x] = Math.round(255 * Math.min(1, Math.max(0, (softH[y * W + x] - 70) / 115)));
  }

  // 2) descontaminação: cor "de dentro" estendida para fora (convolução normalizada), aplicada na faixa de 2px da borda
  const deep = erode(mask, sc(4));
  const pm = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) for (let c = 0; c < 3; c++) pm[i * 3 + c] = (rgb[i * 3 + c] * deep[i]) / 255;
  const blurRGB = async (buf, s) => new Uint8Array(await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).blur(s).raw().toBuffer());
  const num = await blurRGB(pm, 5 * S);
  const den = await blurGray(deep, 5 * S);
  const inner = erode(mask, sc(3)); // fora da faixa de borda a cor original fica intacta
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
  // V2e: borda do cabelo sem a linha escura de 1 px (o `min(orig, interior)` acima escurece e o fundo escuro vaza): na cabeça, a faixa de 6 px da borda
  // recebe a cor do cabelo logo ali dentro (convolução normalizada de 4 px, a partir de 8 px para dentro do corte), não o mínimo.
  if (plan !== "A") {
    const deepH = erode(er, 8), innerH = erode(er, 6);
    const pmH = Buffer.alloc(W * H * 3);
    for (let i = 0; i < W * H; i++) for (let c = 0; c < 3; c++) pmH[i * 3 + c] = (rgb[i * 3 + c] * deepH[i]) / 255;
    const numH = await blurRGB(pmH, 4), denH = await blurGray(deepH, 4);
    let nh = 0;
    for (let y = hy0; y < hy1; y++) for (let x = hx0; x < hx1; x++) {
      const i = y * W + x, e = 1 - innerH[i] / 255;
      if (e <= 0 || denH[i] < 8) continue;
      nh++;
      for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(rgb[i * 3 + c] * (1 - e) + Math.min(255, (numH[i * 3 + c] * 255) / denH[i]) * e);
    }
    console.log(`faixa de borda da cabeça recolorida (px): ${nh}`);
  }
  const cut = sharp(out, { raw: { width: W, height: H, channels: 4 } });
  const cutPng = await cut.png().toBuffer();
  if (process.env.FIGURE_DEBUG) await sharp(cutPng).toFile(process.env.FIGURE_DEBUG);

  const rows = [];
  for (const [name, box] of Object.entries(CROPS)) {
    const base = sharp(cutPng).extract(box);
    for (const w of WIDTHS) {
      const img = base.clone().resize({ width: w, kernel: "lanczos3" });
      for (const [ext, opt] of [["avif", { quality: w >= 760 ? 55 : 68, effort: 6 }], ["webp", { quality: 78, alphaQuality: 90, effort: 6 }]]) {
        const f = path.join(OUT, `figure-${name}-${w}.${ext}`);
        const r = await img.clone()[ext](opt).toFile(f);
        rows.push({ file: path.relative(root, f), w: r.width, h: r.height, kb: +(r.size / 1024).toFixed(1) });
      }
    }
  }
  console.table(rows);
  console.log(`plano ${plan}`);
  // V13: no fim, lib/media-hashes.ts é regravado (?v=<hash> nas URLs; arquivo regravado com o mesmo nome → URL nova).
  if (plan !== "A") await writeMediaHashes();
} finally {
  await rm(tmp, { recursive: true, force: true });
}
