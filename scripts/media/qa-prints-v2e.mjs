// V2e — prints da cabeça (antes × depois) a 100%, 200% e 400%, sobre rio-950 e sobre a cortina do hero → docs/pesquisa/qa/v2e/cabeca-{100,200,400}.png
// Antes = hero da V2d (docs/pesquisa/qa/v2e/antes); depois = public/media/hero. Renderiza com o Chrome headless (DPR 1) a moldura real do hero
// (343×496 css px, cover ancorado embaixo, filtro e fade de globals.css) ampliada por transform. Uso: node scripts/media/qa-prints-v2e.mjs
import { execFileSync } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const qa = path.join(root, "docs/pesquisa/qa/v2e");
await mkdir(qa, { recursive: true });
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BEFORE = path.join(root, "docs/pesquisa/qa/v2e/antes/figure-waist-1140.webp"), AFTER = path.join(root, "public/media/hero/figure-waist-1140.webp");
const band = `linear-gradient(90deg,#27211B 0 7.14%,color-mix(in srgb,#8433FF 16%,transparent) 0 14.28%,#3A2C15 0 21.4%,color-mix(in srgb,#0066FF 15%,transparent) 0 28.5%,color-mix(in srgb,#E2A64B 22%,transparent) 0 35.7%,color-mix(in srgb,#256EFF 17%,transparent) 0 42.8%,color-mix(in srgb,#2B78EC 14%,transparent) 0 50%,#27211B 0 57.1%,color-mix(in srgb,#8433FF 16%,transparent) 0 64.3%,#3A2C15 0 71.4%,color-mix(in srgb,#0066FF 15%,transparent) 0 78.6%,color-mix(in srgb,#E2A64B 22%,transparent) 0 85.7%,color-mix(in srgb,#256EFF 17%,transparent) 0 92.8%,color-mix(in srgb,#2B78EC 14%,transparent) 0 100%)`;
const stage = (src, curtain, white) => `<div class="stage${white ? " white" : ""}">${curtain ? '<div class="curtain"><div class="band"></div></div>' : ""}<img src="file://${src}"></div>`;
for (const z of [1, 2, 4]) {
  const H = z === 1 ? 300 : 220;
  const cell = (src, curtain, label, white = false) => `<div class="win" style="height:${H}px"><div class="zoom" style="transform:translate(171.5px,${H / 2}px) scale(${z}) translate(-171px,-${{ 1: 130, 2: 45, 4: 25 }[z]}px)">${stage(src, curtain, white)}</div><b>${label}</b></div>`;
  const html = `<!doctype html><meta charset=utf-8><style>
body{margin:0;background:#fff;display:flex;gap:10px;font:12px sans-serif}.win{position:relative;width:343px;overflow:hidden;background:#14110D}
b{position:absolute;left:4px;top:4px;color:#fff;background:#000a;padding:1px 4px;z-index:5}.zoom{transform-origin:0 0;width:343px;height:496px}
.stage{position:relative;width:343px;height:496px;background:#14110D;overflow:hidden}.stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;filter:saturate(.85) contrast(1.06);mask-image:linear-gradient(to top,transparent,#000 20%)}
.stage.white{background:#fff}.stage.white img{filter:none;mask-image:none}.curtain{position:absolute;bottom:0;left:30%;right:0;height:496px;overflow:hidden;mask-image:radial-gradient(ellipse 60% 70% at 50% 40%,#000 55%,transparent),linear-gradient(to bottom,transparent,#000 30%),linear-gradient(to right,transparent,#000 22%,#000 78%,transparent);mask-composite:intersect}
.band{position:absolute;inset-block:0;left:-40px;width:calc(200% + 80px);background:${band};filter:blur(40px)}</style>
${cell(BEFORE, false, `antes ${z * 100}% rio`)}${cell(AFTER, false, `depois ${z * 100}% rio`)}${cell(BEFORE, true, `antes ${z * 100}% cortina`)}${cell(AFTER, true, `depois ${z * 100}% cortina`)}${cell(BEFORE, false, `antes ${z * 100}% branco`, true)}${cell(AFTER, false, `depois ${z * 100}% branco`, true)}`;
  const f = path.join(qa, `_p${z}.html`);
  await writeFile(f, html);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", `--window-size=2108,${H}`, `--screenshot=${path.join(qa, `cabeca-${z * 100}.png`)}`, `file://${f}`], { stdio: "ignore" });
  await rm(f);
}
console.log("prints em docs/pesquisa/qa/v2e/cabeca-{100,200,400}.png");
