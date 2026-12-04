import type { CSSProperties, ReactNode } from "react";
import type { SiteDict } from "@/content/site/types";
import { BRANDS, brandIdForExperience, type Brand, type BrandAsset } from "@/lib/brands";

type Company = SiteDict["hero"]["companies"][number];

/** `#experiencia-cloudiabot` → território da empresa (lib/brands.ts). */
const brandOf = (c: Company): Brand | undefined => {
  const id = c.href?.startsWith("#experiencia-") ? brandIdForExperience(c.href.slice("#experiencia-".length)) : undefined;
  return id ? BRANDS[id] : undefined;
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ratio = (a: BrandAsset) => ({ "--logo-ratio": `${a.w} / ${a.h}` }) as CSSProperties;
const maskOf = (src: string): CSSProperties => ({ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` });

/**
 * <img> de logo. fetchPriority="low": sem ele o React põe um <link rel="preload"> para cada logo
 * no <head>, e o único preload da 1ª dobra tem de ser o da figura (o LCP). São ~6 KB.
 */
function Img({ asset, alt, className }: { asset: BrandAsset; alt: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimização de imagem
    <img src={asset.src} alt={alt} width={asset.w} height={asset.h} decoding="async" fetchPriority="low" className={className} style={ratio(asset)} />
  );
}

/**
 * Logo em cor (direcao-v2.md §1.4), com dois ajustes da revisão visual da V4 (r3):
 * - Allstacks: a palavra lilás fina ficava em ~3,5:1. Vale a alternativa do §1.4: o triângulo
 *   colorido (marca compacta) + a palavra em papel-50, em texto.
 * - Wasion: a linha "Wasion Group" do arquivo tem ~5px a 22px de altura e não se lê. Fica o "W"
 *   (marca compacta) + só os caracteres do grupo, que são as linhas 0–28 das 46 do mesmo arquivo
 *   (.hero-logo--han recorta pela máscara; nenhum arquivo novo).
 * O resto como na r1: "image" já vem pronto para o escuro, "mask" é pintado com o tom de tela.
 */
function Logo({ brand }: { brand: Brand }) {
  const { logo, mark } = brand;
  if (brand.id === "allstacks" && mark) {
    return (
      <span className="hero-logo-pair">
        <Img asset={mark} alt="" className="hero-logo" />
        <span className="hero-logo-word">{brand.name}</span>
      </span>
    );
  }
  if (brand.id === "wasion" && mark) {
    return (
      <span role="img" aria-label={brand.name} className="hero-logo-pair">
        <span className="hero-logo bg-brand" style={{ ...ratio(mark), ...maskOf(mark.src) }} />
        <span className="hero-logo hero-logo--han bg-brand" style={maskOf(logo.src)} />
      </span>
    );
  }
  return logo.mode === "mask" ? (
    <span role="img" aria-label={brand.name} className="hero-logo bg-brand" style={{ ...ratio(logo), ...maskOf(logo.src) }} />
  ) : (
    <Img asset={logo} alt={brand.name} className="hero-logo" />
  );
}

/** Conectivo curto antes de um logo ("e", "da", "at", "and"): vai junto com ele na mesma linha. */
const GLUE_BEFORE = /\s(\S{1,3}\s)$/u;
/** Pontuação logo depois de um logo (". Antes," / ","): também não pode abrir a linha seguinte. */
const GLUE_AFTER = /^[.,;:]/u;

type Piece = { text: string } | { c: Company; brand: Brand; before: string; after: string };

/**
 * Frase de empresas com os logos no lugar dos nomes ([GNK], direcao-v2.md §1.3): a frase vem do
 * dict (`hero.current`) e cada nome de `hero.companies` que aparece nela vira o logo, um link para
 * a linha da empresa. Cada logo fica numa peça sem quebra junto com o conectivo curto de antes e a
 * pontuação de depois, então a linha nunca termina em "Cloudia e" com o Wasion sozinho embaixo.
 * Nome que não estiver na frase entra no fim, em texto, para nenhuma empresa sumir se o redator
 * mudar a frase; nome que está na frase mas não tem marca fica como texto, uma vez só.
 */
export default function CompanyLine({
  sentence,
  companies,
  at,
  logoAt,
}: {
  sentence: string;
  companies: Company[];
  at: CSSProperties;
  logoAt: (i: number) => CSSProperties;
}) {
  const byName = new Map(companies.map((c) => [c.name, c]));
  const parts = companies.length
    ? sentence.split(new RegExp(`(${companies.map((c) => escape(c.name)).join("|")})`))
    : [sentence];
  const used = new Set<string>();

  const pieces: Piece[] = [];
  for (const part of parts) {
    const c = byName.get(part);
    const brand = c && !used.has(part) ? brandOf(c) : undefined;
    if (!c || !brand) {
      pieces.push({ text: part });
      continue;
    }
    used.add(part);
    const prev = pieces.at(-1);
    let before = "";
    if (prev && "text" in prev) {
      const m = prev.text.match(GLUE_BEFORE);
      if (m?.[1]) {
        before = m[1];
        prev.text = prev.text.slice(0, prev.text.length - before.length);
      }
    }
    pieces.push({ c, brand, before, after: "" });
  }
  for (let i = 1; i < pieces.length; i++) {
    const cur = pieces[i];
    const prev = pieces[i - 1];
    if (cur && prev && "text" in cur && !("text" in prev)) {
      const m = cur.text.match(GLUE_AFTER);
      if (m) {
        prev.after = m[0];
        cur.text = cur.text.slice(m[0].length);
      }
    }
  }

  let n = 0;
  const out: ReactNode[] = pieces.map((p, i) => {
    if ("text" in p) return p.text;
    const logo = <Logo brand={p.brand} />;
    return (
      <span key={i} className="whitespace-nowrap">
        {p.before}
        <span data-brand={p.brand.id} className="hero-rise hero-logo-slot" style={logoAt(n++)}>
          {p.c.href ? (
            <a href={p.c.href} className="hero-logo-link">
              {logo}
            </a>
          ) : (
            logo
          )}
        </span>
        {p.after}
      </span>
    );
  });
  // Só o que não aparece na frase vai para o fim (o que aparece já está lá, como logo ou texto).
  const rest = companies.filter((c) => !used.has(c.name) && !sentence.includes(c.name)).map((c) => c.name);

  return (
    <p className="hero-in hero-companies mt-4 text-md text-papel-300" style={at}>
      {out}
      {rest.length ? ` ${rest.join(", ")}` : null}
    </p>
  );
}
