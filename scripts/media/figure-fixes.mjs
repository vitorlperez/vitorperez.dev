// Correções manuais da máscara (plano B1, direcao-v2.md §2.4). Plano A: sem correção.
// Coordenadas em unidades da foto antiga (665×1182); applyFixes recebe a escala S (2268/665) da foto original em resolução cheia. Cada correção é um polígono "permitido" (E lógico com a máscara).
import sharp from "sharp";

// R1 (V2d): a luminária de palha encosta no topo da cabeça e o Vision a junta ao cabelo ("chapéu").
// A V2b cortava por um polígono ~10 px DENTRO do cabelo (e o erode de 7 px da máscara comia o resto): o usuário ficou "careca".
// Agora: o contorno do cabelo foi traçado sobre a foto ORIGINAL (2268×4032, coordenadas em px dela, NÃO escaladas por S), ~3 px para FORA do cabelo;
// a franja amarela que sobra nessa folga sai por cor (dropLamp) e o erode da máscara é leve (1 px) dentro de HEAD_BOX (ver figure.mjs).
// V2e: o topo do contorno deixou de ser uma poligonal à mão (os ressaltos viam-se a 200%). Agora é UMA superelipse ajustada (mínimos quadrados aparados, 68 pontos, rms ≈2,7 px:
// 17 marcados à mão + 51 medidos por bordas de luminância ao longo das normais) ao limite externo do cabelo, da têmpora esquerda à direita. n=2 (elipse; a versão livre deu n≈1,8, mas deixava o ápice em ponta).
// Coordenadas em px da original (2268×4032). off = -1 px (para dentro): a elipse única fica ~2–5 px fora do cabelo nas diagonais e a palha entraria como aro; 1 px a menos poupa o cabelo do ápice e das têmporas e a faixa de borda recolore o resto.
export const CROWN = { cx: 1145.2, cy: 1368.4, a: 176.9, b: 183.2, n: 2, off: -1 };
export function crownPoints(step = 0.5) { // têmpora esquerda (y=cy) → topo → têmpora direita; 1 ponto a cada ~step grau
  const { cx, cy, a, b, n, off } = CROWN, pts = [];
  for (let d = 180; d <= 360 + 1e-9; d += step) {
    const t = (d * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    pts.push([cx + Math.sign(c) * (a + off) * Math.abs(c) ** (2 / n), cy + Math.sign(s) * (b + off) * Math.abs(s) ** (2 / n)]);
  }
  return pts;
}
export const HAIR_PX = crownPoints();
export const HEAD_BOX = [930, 1150, 1360, 1410]; // x0, y0, x1, y1 da cabeça (px da original)
const CY = Math.round(CROWN.cy);
const R1_ALLOW_PX = [[0, 4032], [0, CY], ...HAIR_PX, [2268, CY], [2268, 4032]];

/** V2e: dentro da curva e acima da linha das têmporas o corte é a própria curva (a máscara do Vision não pode abrir reentrâncias no cabelo). */
export function fillCrown(mask, W) {
  const out = Uint8Array.from(mask), top = Math.floor(Math.min(...HAIR_PX.map((p) => p[1])));
  for (let y = top; y < CY; y++) {
    let x0 = 1e9, x1 = -1e9; // extensão da curva nesta linha (curva convexa: um intervalo só)
    for (let k = 0; k < HAIR_PX.length - 1; k++) { const [ax, ay] = HAIR_PX[k], [bx, by] = HAIR_PX[k + 1]; if ((ay - y) * (by - y) <= 0 && ay !== by) { const x = ax + ((y - ay) / (by - ay)) * (bx - ax); x0 = Math.min(x0, x); x1 = Math.max(x1, x); } }
    if (x0 < x1) for (let x = Math.ceil(x0) + 1; x < Math.floor(x1); x++) out[y * W + x] = 255;
  }
  return out;
}

export async function applyFixes(plan, mask, W, H) {
  if (plan === "A") return mask;
  const pts = R1_ALLOW_PX.map((p) => `${p[0]},${p[1]}`).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/><polygon points="${pts}" fill="#fff"/></svg>`;
  const allow = await sharp(Buffer.from(svg)).removeAlpha().extractChannel(0).raw().toBuffer();
  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) out[i] = (mask[i] * allow[i]) / 255;
  return fillCrown(out, W);
}

// R7 (V2b): fatias amarelas do fundo (lâmpada/palha) que o Vision deixa entre as pernas e junto ao braço direito.
// Assinatura: canal B ≈ 0 com R e G acesos (amarelo "estourado"); o tecido, a pele e a camisa nunca têm B tão baixo.
// Só tira da máscara onde bate; a poeira do flash (verde-clara, B alto) e o resto do tecido ficam como estão (R5).
export async function dropYellowSlivers(mask, rgb, W, H, S) {
  const bad = new Uint8Array(W * H);
  let n = 0;
  for (let i = 0; i < W * H; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    const lo = Math.min(r, g);
    if (mask[i] > 0 && lo > 35 && b < 0.45 * lo && Math.abs(r - g) < 0.25 * Math.max(r, g)) { bad[i] = 255; n++; }
  }
  if (!n) return { mask, n };
  const grown = new Uint8Array(await sharp(Buffer.from(bad), { raw: { width: W, height: H, channels: 1 } }).blur(0.8 * S).extractChannel(0).raw().toBuffer());
  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) out[i] = grown[i] > 25 ? 0 : mask[i];
  return { mask: out, n };
}

// R1b (V2d): franja de palha que ficou na folga de 3 px entre o contorno e o cabelo (e fios de palha sobre ele). Palha = amarelo vivo e claro (medido: R 227–240, G 158–179, B ≈ 28% de R);
// o cabelo é mais escuro (R 90–172, mesmo com B/R ≈ 0,3–0,4: por isso a regra exige R e G altos) e a testa tem G ≈ 135 e B ≈ 47% de R. Só na faixa de 14 px em volta do contorno traçado (HAIR_PX).
export async function dropLamp(mask, rgb, W, H) {
  const [x0, y0, x1, y1] = HEAD_BOX, bad = new Uint8Array(W * H);
  // distância ao contorno traçado (só a faixa de 14 px em volta dele conta: a testa e o couro cabeludo longe dele nunca são tocados)
  const dist = (x, y) => { let m = 1e9; for (let k = 0; k < HAIR_PX.length - 1; k++) { const [ax, ay] = HAIR_PX[k], [bx, by] = HAIR_PX[k + 1], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } return m; };
  let n = 0;
  for (let y = y0; y < Math.min(y1, 1330); y++) for (let x = x0; x < x1; x++) {
    const i = y * W + x, r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    if (mask[i] > 0 && r > 180 && g > 125 && b < 0.4 * r && dist(x, y) < 14) { bad[i] = 255; n++; }
  }
  if (!n) return { mask, n };
  const grown = new Uint8Array(await sharp(Buffer.from(bad), { raw: { width: W, height: H, channels: 1 } }).blur(1.2).extractChannel(0).raw().toBuffer());
  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) out[i] = grown[i] > 40 ? 0 : mask[i];
  return { mask: out, n };
}
