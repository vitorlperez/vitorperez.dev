/**
 * Marcas das empresas (direcao-v2.md §1.2–1.4). Fonte única para hero, ledger, citações e
 * DemoFrame: o id vira `data-brand` (globals.css resolve --brand/-wash/-line) e o logo sai daqui,
 * não de `content/` (os campos `logo` de content/site/* deixam de ser lidos; a V3 os remove).
 *
 * Cores: só no CSS (globals.css: --color-<id>, -wash, -line, -marca; na UI, bg-brand/text-brand
 * dentro de [data-brand]). Este mapa não repete hex, para não haver duas fontes.
 *
 * Os arquivos ficam em public/media/logos/ e são gerados pela esteira V2 (scripts/media/logos.mjs).
 * `w`/`h` são as dimensões do arquivo exportado (2× a altura de exibição, sem upscale): vão no
 * HTML como proporção, para reservar o espaço (CLS 0). Quem exibe escala pela altura.
 */

import { mediaUrl } from "@/lib/media";
import { logos } from "@/lib/media-hashes";

/** Logo de public/media/logos com ?v=<hash do conteúdo> (lib/media.ts). */
const logo = (file: `${string}.webp`) => mediaUrl(logos, `/media/logos/${file}`) as BrandAsset["src"];

/** Empresas com território de cor e logo. Reino primeiro: é a empresa atual (direcao-v2.md §1.5). */
export const COMPANY_BRAND_IDS = ["reino", "allstacks", "estoca", "cloudia", "wasion"] as const;
export type CompanyBrandId = (typeof COMPANY_BRAND_IDS)[number];

/** Todo território de cor: as 5 empresas + o Arquivio (produto do Vitor, sem logo raster). */
export type BrandId = CompanyBrandId | "arquivio";

/**
 * "image": o arquivo já tem as cores certas para o fundo escuro (Allstacks original, Cloudia com o
 * preto invertido em papel-50, Reino no ouro oficial: 9,13:1 sobre rio-950).
 * "mask": logo de cor única, usado como `mask-image` e pintado com o tom de tela (`bg-<id>`).
 */
export type LogoMode = "image" | "mask";

export type BrandAsset = {
  /** Com ?v=<hash do conteúdo> (lib/media.ts): o logo da Reino já foi regravado com o mesmo nome. */
  src: `/media/logos/${string}.webp?v=${string}`;
  w: number;
  h: number;
  mode: LogoMode;
};

export type Brand = {
  id: CompanyBrandId;
  /** Nome como está no site (alt/sr-only), ex.: "Cloudiabot" e não a marca atual "Cloudia". */
  name: string;
  logo: BrandAsset;
  /** Marca compacta (16–20px). Ausente → usar o logo inteiro na altura pequena (Estoca). */
  mark?: BrandAsset;
};

export const BRANDS: Record<CompanyBrandId, Brand> = {
  reino: {
    id: "reino",
    name: "Reino Capital",
    // SVG oficial, recorte viewBox 90 431 926 218 (§1.5) → 204×48. Ouro oficial, sem recolorir.
    logo: { src: logo("reino.webp"), w: 204, h: 48, mode: "image" },
    // Símbolo, viewBox 90 431 222 218 → 49×48.
    mark: { src: logo("reino-mark.webp"), w: 49, h: 48, mode: "image" },
  },
  allstacks: {
    id: "allstacks",
    name: "Allstacks",
    // Fonte 500×115 → h 48.
    logo: { src: logo("allstacks.webp"), w: 209, h: 48, mode: "image" },
    // Símbolo (triângulo) → 49×48.
    mark: { src: logo("allstacks-mark.webp"), w: 49, h: 48, mode: "image" },
  },
  estoca: {
    id: "estoca",
    name: "Estoca",
    // Fonte 1920×601 com margem; aparada = 1742×339 → h 48.
    logo: { src: logo("estoca.webp"), w: 247, h: 48, mode: "mask" },
  },
  cloudia: {
    id: "cloudia",
    name: "Cloudiabot",
    // Fonte 226×52 → h 48; pixels #181818 viram papel-50, o "ia" mantém o degradê.
    logo: { src: logo("cloudia.webp"), w: 209, h: 48, mode: "image" },
    // Símbolo até a 1ª coluna transparente (V2, v2-estado.md) → 66×48.
    mark: { src: logo("cloudia-mark.webp"), w: 66, h: 48, mode: "image" },
  },
  wasion: {
    id: "wasion",
    name: "Wasion",
    // Fonte 224×46, sem upscale (exibir até 23px).
    logo: { src: logo("wasion.webp"), w: 224, h: 46, mode: "mask" },
    // "W" até a 1ª coluna transparente (V2, v2-estado.md) → 71×46.
    mark: { src: logo("wasion-mark.webp"), w: 71, h: 46, mode: "mask" },
  },
};

/** Ordem do hero: atual primeiro, depois as anteriores. */
export const BRAND_ORDER: readonly CompanyBrandId[] = ["reino", "allstacks", "estoca", "cloudia", "wasion"];

/** `ExperienceEntry.id` → território. Só "cloudiabot" difere (marca atual Cloudia). */
const EXPERIENCE_TO_BRAND: Record<string, CompanyBrandId> = {
  reino: "reino",
  allstacks: "allstacks",
  estoca: "estoca",
  cloudiabot: "cloudia",
  wasion: "wasion",
};

/** Território de uma linha de experiência (ou `undefined`: sem cor, cai no ocre). */
export function brandIdForExperience(experienceId: string): CompanyBrandId | undefined {
  return EXPERIENCE_TO_BRAND[experienceId];
}

/** Marca de uma linha de experiência. */
export function brandForExperience(experienceId: string): Brand | undefined {
  const id = brandIdForExperience(experienceId);
  return id ? BRANDS[id] : undefined;
}

/** Asset compacto (16–20px): a marca, ou o logo inteiro quando a empresa não tem símbolo. */
export function compactAsset(brand: Brand): BrandAsset {
  return brand.mark ?? brand.logo;
}

/** Largura de exibição para uma altura (proporção do arquivo, arredondada). */
export function widthAt(asset: BrandAsset, height: number): number {
  return Math.round((asset.w * height) / asset.h);
}
