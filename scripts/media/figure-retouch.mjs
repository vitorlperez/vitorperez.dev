// V2b r2 — retoque leve e reproduzível, só nos pontos pedidos pelo usuário (coordenadas na foto original 2268×4032):
//  (a) olho vermelho nas duas pupilas; (b) ponto escuro na fresta da manga direita (furo da máscara + pixels escuros);
//  (c) manchas pálidas de poeira do flash no paletó e na calça. Mais nada é tocado.
// Preenchimento = cor de baixa frequência dos vizinhos (convolução normalizada) + o grão original (passa-alta) — não fica "chapado".
import sharp from "sharp";

const blur = async (buf, w, h, ch, s) => {
  const img = sharp(Buffer.from(buf), { raw: { width: w, height: h, channels: ch } }).blur(s);
  return new Uint8Array(await (ch === 1 ? img.extractChannel(0) : img).raw().toBuffer()); // 1 canal: sem extractChannel o sharp devolve 3
};
const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

// Centros das manchas pálidas (medidos na foto original); cada ROI procura a mancha num raio R.
export const DUST = [[1037, 3138], [1288, 3081], [831, 3047], [922, 3509]];
export const EYES = [[1080, 1396], [1215, 1411]];
export const SLEEVE = [1501, 2470];
/** Insumo esperado: 08-terno-noite-original.jpg, 2268×4032, RGB. As coordenadas acima só valem para ele. */
export const EXPECTED = { width: 2268, height: 4032, channels: 3 };

/** Falha alto (throw) se o insumo não for a foto esperada: retocar outra foto nessas coordenadas a estragaria. */
export function assertInput(rgb, mask, W) {
  const { width, height, channels } = EXPECTED;
  const H = rgb.length / (W * channels);
  if (W !== width || H !== height) throw new Error(`figure-retouch: insumo ${W}×${H} (${rgb.length} bytes RGB), esperado ${width}×${height}. Nada foi retocado.`);
  if (mask.length !== width * height) throw new Error(`figure-retouch: máscara com ${mask.length} px, esperado ${width * height} (${width}×${height}). Nada foi retocado.`);
}

/** Troca, dentro de `spot` (0..255, suave), a cor pelo fundo vizinho + grão. Opera num patch [x0,y0,pw,ph]. */
async function fillPatch(rgb, W, [x0, y0, pw, ph], spot, sigma) {
  const P = new Uint8Array(pw * ph * 3);
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) for (let c = 0; c < 3; c++) P[(y * pw + x) * 3 + c] = rgb[((y0 + y) * W + x0 + x) * 3 + c];
  const keep = new Uint8Array(pw * ph);
  for (let i = 0; i < keep.length; i++) keep[i] = spot[i] > 8 ? 0 : 255;
  const pk = Buffer.alloc(pw * ph * 3);
  for (let i = 0; i < keep.length; i++) for (let c = 0; c < 3; c++) pk[i * 3 + c] = (P[i * 3 + c] * keep[i]) / 255;
  const num = await blur(pk, pw, ph, 3, sigma);
  const den = await blur(keep, pw, ph, 1, sigma);
  const low = await blur(P, pw, ph, 3, 3);
  let n = 0;
  for (let i = 0; i < pw * ph; i++) {
    const w = spot[i] / 255;
    if (!w) continue;
    n++;
    for (let c = 0; c < 3; c++) {
      const fill = den[i] > 4 ? (num[i * 3 + c] * 255) / den[i] : P[i * 3 + c];
      const v = fill + 0.8 * (P[i * 3 + c] - low[i * 3 + c]);
      rgb[((y0 + Math.floor(i / pw)) * W + x0 + (i % pw)) * 3 + c] = clamp(P[i * 3 + c] * (1 - w) + v * w);
    }
  }
  return n;
}

export async function retouch(rgb, mask, W) {
  assertInput(rgb, mask, W);
  const log = {};
  // (c) poeira: mancha = amarelada/esverdeada e clara demais para o tecido (azul-cinza, B ≥ R) dentro do ROI
  const R = 60;
  log.dust = [];
  for (const [cx, cy] of DUST) {
    const x0 = cx - R, y0 = cy - R, pw = 2 * R, ph = 2 * R;
    const m = new Uint8Array(pw * ph);
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      const i = ((y0 + y) * W + x0 + x) * 3, r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
      const dx = x - R, dy = y - R;
      if (dx * dx + dy * dy < 45 * 45 && (r + g) / 2 - b > 7 && Math.abs(r - g) < 16 && b > 55) m[y * pw + x] = 255;
    }
    const grown = await blur(m, pw, ph, 1, 4);
    const g2 = new Uint8Array(grown.map((v) => (v > 30 ? 255 : 0)));
    const soft = await blur(g2, pw, ph, 1, 2.5);
    log.dust.push({ at: [cx, cy], px: await fillPatch(rgb, W, [x0, y0, pw, ph], soft, 10) });
  }
  // (a) olho vermelho: só dentro de r=15 do centro da pupila; "vermelhidão" = R / média(G,B)
  log.eyes = [];
  for (const [cx, cy] of EYES) {
    let n = 0;
    for (let y = cy - 16; y <= cy + 16; y++) for (let x = cx - 16; x <= cx + 16; x++) {
      const d = Math.hypot(x - cx, y - cy); if (d > 15) continue;
      const i = (y * W + x) * 3, r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
      const rr = r / ((g + b) / 2 + 1);
      const edge = d > 11 ? Math.max(0, (15 - d) / 4) : 1; // some devagar na borda do raio
      const w = Math.min(1, Math.max(0, (rr - 1.9) / 0.6)) * edge;
      if (w > 0) {
        const m = (g + b) / 2 * 0.75;
        rgb[i] = clamp(r * (1 - w) + m * w); rgb[i + 1] = clamp(g * (1 - w) + m * w); rgb[i + 2] = clamp(b * (1 - w) + m * 1.05 * w); n++;
      }
      // V2e: tom rosado que sobra na íris/pupila → R≈G≈B (tira só o excesso de vermelho sobre (G+B)/2, com borda macia até r=15)
      { const ex = r - (g + b) / 2; if (d < 15 && ex > 4) { const wn = Math.min(1, (ex - 4) / 10) * (d > 11 ? (15 - d) / 4 : 1), m2 = (g + b) / 2; rgb[i] = clamp(r * (1 - wn) + m2 * wn); rgb[i + 1] = clamp(g * (1 - wn) + m2 * wn); rgb[i + 2] = clamp(b * (1 - wn) + m2 * wn); } }
      // brilho do flash (catchlight) rosado → neutro
      if (d < 9 && Math.min(r, g, b) > 150 && r - b > 10) { const a = (r + g + b) / 3; rgb[i] = clamp(a); rgb[i + 1] = clamp(a); rgb[i + 2] = clamp(a); }
    }
    log.eyes.push({ at: [cx, cy], px: n });
  }
  // (b) ponto escuro na manga: componente de "buraco" da máscara (alfa < 128) em torno do ponto, preenchido de tecido e opaco
  {
    const [sx, sy] = SLEEVE, Rr = 70;
    const x0 = sx - Rr, y0 = sy - Rr, pw = 2 * Rr, ph = 2 * Rr;
    const hole = new Uint8Array(pw * ph);
    let seed = -1, best = 1e9;
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) if (mask[(y0 + y) * W + x0 + x] < 128) {
      hole[y * pw + x] = 255; const d = Math.hypot(x - Rr, y - Rr); if (d < best) { best = d; seed = y * pw + x; }
    }
    const comp = new Uint8Array(pw * ph);
    let n = 0, bx0 = pw, bx1 = 0, by0 = ph, by1 = 0;
    if (seed >= 0 && best < 30) {
      const st = [seed]; comp[seed] = 255;
      while (st.length) { const p = st.pop(); n++; const px = p % pw, py = (p / pw) | 0; bx0 = Math.min(bx0, px); bx1 = Math.max(bx1, px); by0 = Math.min(by0, py); by1 = Math.max(by1, py);
        for (const q of [p - 1, p + 1, p - pw, p + pw]) if (q >= 0 && q < pw * ph && hole[q] && !comp[q]) { comp[q] = 255; st.push(q); } }
    }
    // sobras amarelas (B≈0) coladas ao furo, mesma assinatura do R7 em figure-fixes.mjs
    if (n) for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      if (Math.hypot(x - Rr, y - Rr) > 40) continue;
      const i = ((y0 + y) * W + x0 + x) * 3, r = rgb[i], g = rgb[i + 1], b = rgb[i + 2], lo = Math.min(r, g);
      if (lo > 35 && b < 0.65 * lo && Math.abs(r - g) < 0.25 * Math.max(r, g)) comp[y * pw + x] = 255;
    }
    const touchesEdge = bx0 === 0 || by0 === 0 || bx1 === pw - 1 || by1 === ph - 1;
    if (!n || touchesEdge || n > 6000) { log.sleeve = { skipped: true, n, bbox: [bx0, by0, bx1, by1] }; }
    else {
      const grown = await blur(comp, pw, ph, 1, 3);
      const g2 = new Uint8Array(grown.map((v) => (v > 20 ? 255 : 0)));
      const soft = await blur(g2, pw, ph, 1, 1.5);
      log.sleeve = { px: await fillPatch(rgb, W, [x0, y0, pw, ph], soft, 8), holePx: n, bbox: [bx0 + x0, by0 + y0, bx1 + x0, by1 + y0] };
      for (let i = 0; i < pw * ph; i++) if (g2[i]) mask[(y0 + Math.floor(i / pw)) * W + x0 + (i % pw)] = 255;
    }
  }
  return log;
}
