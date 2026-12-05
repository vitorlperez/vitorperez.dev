// Correções manuais da máscara (plano B1, direcao-v2.md §2.4). Plano A: sem correção.
// Coordenadas em unidades da foto antiga (665×1182); applyFixes recebe a escala S (2268/665) da foto original em resolução cheia. Cada correção é um polígono "permitido" (E lógico com a máscara).
import sharp from "sharp";

// R1 (V2d): a luminária de palha encosta no topo da cabeça e o Vision a junta ao cabelo ("chapéu").
// A V2b cortava por um polígono ~10 px DENTRO do cabelo (e o erode de 7 px da máscara comia o resto): o usuário ficou "careca".
// Agora: o contorno do cabelo foi traçado sobre a foto ORIGINAL (2268×4032, coordenadas em px dela, NÃO escaladas por S), ~3 px para FORA do cabelo;
// a franja amarela que sobra nessa folga sai por cor (dropLamp) e o erode da máscara é leve (1 px) dentro de HEAD_BOX (ver figure.mjs).
export const HAIR_PX = [
  [985, 1290], [1000, 1262], [1025, 1240], [1040, 1223], [1067, 1207], [1090, 1194], [1120, 1182], [1140, 1180],
  [1180, 1185], [1217, 1197], [1240, 1210], [1267, 1234], [1283, 1257], [1303, 1290], [1323, 1378],
];
export const HEAD_BOX = [940, 1150, 1360, 1400]; // x0, y0, x1, y1 da cabeça (px da original)
const R1_ALLOW_PX = [[0, 4032], [0, 1371], [965, 1371], ...HAIR_PX, [2268, 1378], [2268, 4032]];

export async function applyFixes(plan, mask, W, H) {
  if (plan === "A") return mask;
  const pts = R1_ALLOW_PX.map((p) => `${p[0]},${p[1]}`).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/><polygon points="${pts}" fill="#fff"/></svg>`;
  const allow = await sharp(Buffer.from(svg)).removeAlpha().extractChannel(0).raw().toBuffer();
  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) out[i] = (mask[i] * allow[i]) / 255;
  return out;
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
