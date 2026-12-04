// Correções manuais da máscara (plano B1, direcao-v2.md §2.4). Plano A: sem correção.
// Coordenadas na foto original (665×1182). Cada correção é um polígono "permitido" (E lógico com a máscara).
import sharp from "sharp";

// R1: a luminária de palha encosta no topo da cabeça e o Vision a junta ao cabelo ("chapéu").
// O polígono segue o contorno do cabelo (2px para dentro, para não sobrar franja amarela) e libera tudo abaixo.
const HAIR = [
  [283, 402], [287, 382], [297, 366], [310, 357], [326, 352], [342, 350], [358, 353],
  [371, 361], [381, 374], [387, 389], [388, 404],
];
const R1_ALLOW = [[0, 1182], [0, 404], ...HAIR.slice(0, 1), ...HAIR, [665, 404], [665, 1182]];

export async function applyFixes(plan, mask, W, H) {
  if (plan === "A") return mask;
  const pts = R1_ALLOW.map((p) => p.join(",")).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/><polygon points="${pts}" fill="#fff"/></svg>`;
  const allow = await sharp(Buffer.from(svg)).removeAlpha().extractChannel(0).raw().toBuffer();
  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) out[i] = (mask[i] * allow[i]) / 255;
  return out;
}
