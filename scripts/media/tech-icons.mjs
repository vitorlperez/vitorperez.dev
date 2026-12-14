// V6 · Ícones de tecnologia (direcao-v6-icones-tecnologia.md §b/§c). Uso: node scripts/media/tech-icons.mjs
// Roda SEM rede: lê os 19 SVGs vendorizados de scripts/media/tech-icons/src (Simple Icons 16.41.0, ver LICENSES.md) e gera
//   public/media/tech/tech.svg  (sprite <symbol>, paths sem fill/style: herdam currentColor)
//   lib/tech-icons.ts           (TECH_ICON: nome exibido → slug; TECH_SEM_ICONE: nomes decididos sem ícone)
//   lib/media-hashes.ts         (via writeMediaHashes)
// Tecnologia nova nas stacks: decidir aqui (ICON ou SEM_ICONE); lib/tech-icons.test.mjs falha enquanto não houver decisão.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { writeMediaHashes } from "./media-hashes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = path.join(root, "scripts/media/tech-icons/src");
const SPRITE = path.join(root, "public/media/tech/tech.svg");
const MAP = path.join(root, "lib/tech-icons.ts");
const VERSION = "16.41.0";

/** Nome exibido → slug do Simple Icons. React Native usa o símbolo do React. */
const ICON = {
  Python: "python", PostgreSQL: "postgresql", Django: "django", FastAPI: "fastapi", Flask: "flask",
  MariaDB: "mariadb", Pytest: "pytest", TypeScript: "typescript", "Next.js": "nextdotjs",
  "React Native": "react", Expo: "expo", LangChain: "langchain", React: "react",
  Redis: "redis", MongoDB: "mongodb", Datadog: "datadog", Docker: "docker", JavaScript: "javascript",
  jQuery: "jquery", Bootstrap: "bootstrap",
};

/** Decididos SEM ícone (PT e EN). Vue.js: CC BY-NC-SA; MySQL/SQLAlchemy: decisão do usuário (perfil.md item 13); WhatsApp/Meta: direcao.md:224; AWS*: fora do Simple Icons. */
const SEM_ICONE = [
  "Vue.js", "MySQL", "SQLAlchemy", "WhatsApp API", "Meta API", "AWS", "AWS Lambda", "ECS", "RDS", "CloudWatch", "pgvector",
  "LLM", "RAG", "Busca híbrida", "Hybrid search", "Evals de IA", "AI evals", "SSE", "Tool calling",
  "Multi-tenant", "Microsserviços", "Microservices", "CI/CD", "REST", "TDD", "Webhooks",
];

const slugs = [...new Set(Object.values(ICON))].sort();
const onDisk = (await readdir(SRC)).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)).sort();
if (JSON.stringify(onDisk) !== JSON.stringify(slugs)) {
  throw new Error(`tech-icons: SVGs em ${path.relative(root, SRC)} (${onDisk.join(",")}) ≠ slugs do mapa (${slugs.join(",")})`);
}

const symbols = [];
for (const slug of slugs) {
  const svg = await readFile(path.join(SRC, `${slug}.svg`), "utf8");
  const vb = svg.match(/viewBox="([^"]+)"/)?.[1];
  const ds = [...svg.matchAll(/<path\s+d="([^"]+)"\s*\/>/g)].map((m) => m[1]);
  if (vb !== "0 0 24 24" || ds.length === 0 || /fill=|style=/.test(svg)) throw new Error(`tech-icons: ${slug}.svg fora do padrão (viewBox 24, só <path d>, sem fill/style)`);
  symbols.push(`<symbol id="${slug}" viewBox="0 0 24 24">${ds.map((d) => `<path d="${d}"/>`).join("")}</symbol>`);
}
const sprite = [
  `<svg xmlns="http://www.w3.org/2000/svg">`,
  `<!-- GERADO por scripts/media/tech-icons.mjs. Simple Icons ${VERSION} (CC0 no repositório; licença e diretrizes por ícone em scripts/media/tech-icons/LICENSES.md).`,
  `     Marcas de terceiros: uso referencial ao lado do nome. MIT (aviso em LICENSES.md): javascript, bootstrap. -->`,
  ...symbols,
  `</svg>`,
  ``,
].join("\n");
await mkdir(path.dirname(SPRITE), { recursive: true });
await writeFile(SPRITE, sprite);

const ts = [
  "// GERADO por scripts/media/tech-icons.mjs. Não editar à mão: rode `node scripts/media/tech-icons.mjs`.",
  "// Nome exibido da tecnologia (experience.entries[].stack, PT e EN) → id do <symbol> em public/media/tech/tech.svg.",
  "",
  "export const TECH_ICON: Readonly<Record<string, string>> = {",
  ...Object.entries(ICON).map(([n, s]) => `  ${JSON.stringify(n)}: ${JSON.stringify(s)},`),
  "};",
  "",
  "/** Slug do símbolo para um nome exibido, ou undefined. Só chaves próprias (sem 'constructor', 'toString'…). */",
  "export function techIconSlug(name: string): string | undefined {",
  "  return Object.hasOwn(TECH_ICON, name) ? TECH_ICON[name] : undefined;",
  "}",
  "",
  "/** Nomes decididos SEM ícone (conceitos, AWS, marcas sem licença/diretriz clara). Tudo fora dos dois mapas é decisão pendente. */",
  "export const TECH_SEM_ICONE: readonly string[] = [",
  ...SEM_ICONE.map((n) => `  ${JSON.stringify(n)},`),
  "];",
  "",
].join("\n");
await writeFile(MAP, ts);
console.log(`tech-icons: ${slugs.length} símbolos, ${Object.keys(ICON).length} nomes com ícone, ${SEM_ICONE.length} sem → public/media/tech/tech.svg, lib/tech-icons.ts`);
await writeMediaHashes();
