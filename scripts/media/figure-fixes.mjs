// Correções manuais da máscara (plano B1, direcao-v2.md §2.4). Plano A: sem correção.
// Coordenadas em unidades da foto antiga (665×1182); applyFixes recebe a escala S (2268/665) da foto original em resolução cheia. Cada correção é um polígono "permitido" (E lógico com a máscara).
import sharp from "sharp";

// R1: a luminária de palha encosta no topo da cabeça e o Vision a junta ao cabelo ("chapéu").
// O polígono segue o contorno do cabelo (2px para dentro, para não sobrar franja amarela) e libera tudo abaixo.
const HAIR = [
  [283, 402], [287, 382], [297, 366], [310, 357], [326, 352], [342, 350], [358, 353],
  [371, 361], [381, 374], [387, 389], [388, 404],
];
const R1_ALLOW = [[0, 1182], [0, 404], ...HAIR.slice(0, 1), ...HAIR, [665, 404], [665, 1182]];

export async function applyFixes(plan, mask, W, H, S = 1) {
  if (plan === "A") return mask;
  const pts = R1_ALLOW.map((p) => `${(p[0] * S).toFixed(1)},${(p[1] * S).toFixed(1)}`).join(" ");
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
