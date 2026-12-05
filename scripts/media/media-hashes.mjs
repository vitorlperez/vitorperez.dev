// V13 · Cache das imagens: grava lib/media-hashes.ts com o hash do conteúdo de cada arquivo de public/media/**.
// As URLs saem como /media/<pasta>/<arquivo>?v=<hash> (lib/media.ts), então um arquivo regravado com o
// mesmo nome (a foto do hero foi trocada várias vezes) ganha URL nova e nenhum visitante vê a versão antiga.
// Uso: node scripts/media/media-hashes.mjs   (os scripts de mídia chamam writeMediaHashes() no fim).
// Uma exportação por pasta: quem importa só `logos` não leva o mapa das outras pastas para o bundle.
// lib/media.test.mjs confere que o arquivo gerado bate com o disco (esqueceu de rodar → teste vermelho).
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MEDIA = path.join(root, "public/media");
const OUT = path.join(root, "lib/media-hashes.ts");
const ROOT_KEY = "root"; // arquivos soltos em public/media (hoje nenhum)

export const hashOf = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);

/** { pasta: { arquivo: hash } }, pastas e arquivos em ordem (saída estável). Só um nível de pasta. */
export async function computeMediaHashes() {
  const groups = {};
  for (const e of (await readdir(MEDIA, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith(".")) continue;
    const dir = e.isDirectory() ? e.name : ROOT_KEY;
    const files = e.isDirectory() ? (await readdir(path.join(MEDIA, e.name))).filter((f) => !f.startsWith(".")).sort() : [e.name];
    for (const f of files) {
      const abs = e.isDirectory() ? path.join(MEDIA, e.name, f) : path.join(MEDIA, f);
      (groups[dir] ??= {})[f] = hashOf(await readFile(abs));
    }
  }
  return groups;
}

export function renderMediaHashes(groups) {
  const lines = [
    "// GERADO por scripts/media/media-hashes.mjs. Não editar à mão: rode `node scripts/media/media-hashes.mjs`.",
    "// Hash (sha256, 10 hex) do conteúdo de cada arquivo de public/media/<pasta>/, usado em ?v= (lib/media.ts).",
    "",
  ];
  for (const [dir, files] of Object.entries(groups)) {
    lines.push(`export const ${dir.replace(/[^A-Za-z0-9_]/g, "_")}: Readonly<Record<string, string>> = {`);
    for (const [f, h] of Object.entries(files)) lines.push(`  ${JSON.stringify(f)}: ${JSON.stringify(h)},`);
    lines.push("};", "");
  }
  return lines.join("\n");
}

export async function writeMediaHashes() {
  const groups = await computeMediaHashes();
  await writeFile(OUT, renderMediaHashes(groups));
  const n = Object.values(groups).reduce((s, g) => s + Object.keys(g).length, 0);
  console.log(`media-hashes: ${n} arquivos → ${path.relative(root, OUT)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await writeMediaHashes();
