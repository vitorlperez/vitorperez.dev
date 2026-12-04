import type { CSSProperties, ReactNode } from "react";
import type { SiteDict } from "@/content/site/types";
import { BRANDS, brandIdForExperience, type Brand } from "@/lib/brands";

type Company = SiteDict["hero"]["companies"][number];

/** `#experiencia-cloudiabot` → território da empresa (lib/brands.ts). */
const brandOf = (c: Company): Brand | undefined => {
  const id = c.href?.startsWith("#experiencia-") ? brandIdForExperience(c.href.slice("#experiencia-".length)) : undefined;
  return id ? BRANDS[id] : undefined;
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Logo em cor (§1.4): "image" já vem pronto para o escuro; "mask" é pintado com o tom de tela. */
function Logo({ brand }: { brand: Brand }) {
  const { logo } = brand;
  // Altura no CSS (.hero-logo: 22px, 20px < 768); a largura sai da proporção do arquivo.
  const style = { "--logo-ratio": `${logo.w} / ${logo.h}` } as CSSProperties;
  return logo.mode === "mask" ? (
    <span
      role="img"
      aria-label={brand.name}
      className="hero-logo bg-brand"
      style={{ ...style, maskImage: `url(${logo.src})`, WebkitMaskImage: `url(${logo.src})` }}
    />
  ) : (
    // fetchPriority="low": sem ele o React põe um <link rel="preload"> para cada logo no <head>, e o
    // único preload da 1ª dobra tem de ser o da figura (o LCP real). São ~6 KB e entram no 1º frame.
    // eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimização de imagem
    <img src={logo.src} alt={brand.name} width={logo.w} height={logo.h} decoding="async" fetchPriority="low" className="hero-logo" style={style} />
  );
}

/**
 * Frase de empresas com os logos no lugar dos nomes ([GNK], direcao-v2.md §1.3): a frase vem do
 * dict (`hero.current`) e cada nome de `hero.companies` que aparece nela vira o logo, um link para
 * a linha da empresa. Nome que não estiver na frase (ou sem logo) entra no fim, em texto, para
 * nenhuma empresa sumir se o redator mudar a frase.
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
  let n = 0;

  const out: ReactNode[] = parts.map((part, i) => {
    const c = byName.get(part);
    const brand = c && !used.has(part) ? brandOf(c) : undefined;
    if (!c || !brand) return part;
    used.add(part);
    const logo = <Logo brand={brand} />;
    return (
      <span key={i} data-brand={brand.id} className="hero-rise hero-logo-slot" style={logoAt(n++)}>
        {c.href ? (
          <a href={c.href} className="hero-logo-link">
            {logo}
          </a>
        ) : (
          logo
        )}
      </span>
    );
  });
  const rest = companies.filter((c) => !used.has(c.name)).map((c) => c.name);

  return (
    <p className="hero-in hero-companies mt-4 text-md text-papel-300" style={at}>
      {out}
      {rest.length ? ` ${rest.join(", ")}` : null}
    </p>
  );
}
