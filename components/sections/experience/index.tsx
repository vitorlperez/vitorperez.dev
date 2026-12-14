import { Disclosure } from "@/components/ui/Disclosure";
import { LinkOut } from "@/components/ui/LinkOut";
import { TechIcon } from "@/components/ui/TechIcon";
import type { ExperienceEntry, SectionProps } from "@/content/site/types";
import { brandForExperience, widthAt, type BrandAsset } from "@/lib/brands";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings, type UiStrings } from "@/lib/i18n/ui";
import { countable } from "./countable";
import Ledger, { type LedgerRow } from "./Ledger";
import { Skills } from "./Skills";
import { getLedgerStrings, type LedgerStrings } from "./strings";

/**
 * Experiência (direcao.md §5.3, esteira E6; direcao-v2 §1.3 e §3.2, esteira V5). Server component:
 * período, logo, cargo, contexto, resultado em destaque, faixa estimada e chips saem como HTML;
 * "Ver resultados" é um Disclosure nativo por linha (resultados, números com fonte e links; abre
 * sem JS), e "Ver especialidades por área" outro, logo abaixo do filtro (direcao-v4 §1 e §3). A ilha `Ledger` só cuida do filtro por
 * tecnologia, de abrir a linha citada e de montar a demo da empresa ("Ver na prática").
 */

/** Altura do logo na linha (§1.4): 24px, sem passar de metade do arquivo exportado (Wasion: 23px). */
const LOGO_H = 24;

/**
 * Logo do ledger. Igual ao BrandLogo do demo-kit (congelado), mas fora do caminho crítico: o React
 * gera <link rel=preload> no <head> para todo <img> sem loading="lazy", e o ledger fica abaixo da
 * dobra. lazy + fetchPriority low; width/height reservam o espaço (CLS 0). "mask": CSS mask-image
 * pintado com bg-brand (não gera preload).
 */
function LedgerLogo({ asset, height }: { asset: BrandAsset; height: number }) {
  const width = widthAt(asset, height);
  if (asset.mode === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- export estático, imagem já otimizada (V2)
      <img
        src={asset.src}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        fetchPriority="low"
        decoding="async"
        className="block max-w-full shrink-0"
      />
    );
  }
  const mask = `url(${asset.src})`;
  return (
    <span
      aria-hidden="true"
      className="block max-w-full shrink-0 bg-brand"
      style={{
        width,
        height,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}

/**
 * Valor de uma métrica. O 1º número de cada empresa conta de 0 até ele (X3), se `countable` aceitar
 * (ambíguo no idioma ou ≤ 1 fica estático): o texto real fica no fluxo (lido pelo leitor de tela e
 * reservando a largura) e a contagem é uma cópia aria-hidden empilhada na mesma célula de grid. Sem JS ou com reduced-motion, a cópia nem aparece (globals.css, bloco E12-c).
 */
function MetricValue({ value, lang, count }: { value: string; lang: Lang; count: boolean }) {
  const c = count ? countable(value, lang) : null;
  if (!c) return <span className="font-medium text-papel-50 tabular-nums">{value}</span>;
  return (
    <span
      data-count={c.n}
      data-count-dec={c.dec || undefined}
      data-count-group={c.grouped ? "" : undefined}
      className="count font-medium text-papel-50 tabular-nums"
    >
      <span className="count__real">{value}</span>
      <span aria-hidden="true" className="count__out">
        {c.prefix}
        <span data-count-num="">{c.digits}</span>
        {c.suffix}
      </span>
    </span>
  );
}

function Details({
  entry,
  ui,
  s,
  lang,
  note,
}: {
  entry: ExperienceEntry;
  ui: UiStrings;
  s: LedgerStrings;
  lang: Lang;
  /** experience.more.body: a nota sobre a origem dos números, junto deles. */
  note?: string[];
}) {
  const metrics = entry.metrics?.filter((m) => m.sourceUrl) ?? [];
  const restStack = entry.stack.slice(s.rowTech);
  return (
    <>
      {/* Local fora da vista (§3.2 lista só período, logo, cargo, resumo e chips na linha). */}
      {entry.location ? <p className="mb-4 text-sm text-papel-400">{entry.location}</p> : null}
      {entry.highlights.length ? (
        <>
          <h4 className="sr-only">{s.highlightsLabel}</h4>
          <ul className="measure space-y-2.5 text-base text-papel-300">
            {entry.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-controle-500" />
                {/* pretty vem da base (li); no celular, balance: o pretty do Chrome deixava palavra longa
                    sozinha ("significativamente.", revisão visual v12, A2). */}
                <span className="max-sm:text-balance">{h}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {/* Slot de números públicos: só renderiza com fonte; rótulos já dizem que o dado é da empresa. */}
      {metrics.length ? (
        <ul aria-label={s.metricsLabel(entry.company)} className="mt-6 space-y-3 border-l border-linha-700 pl-4">
          {metrics.map((m, i) => (
            <li key={`${m.value}-${m.label}`} className="text-sm text-papel-400">
              <MetricValue value={m.value} lang={lang} count={i === 0} /> {m.label}{" "}
              <span className="whitespace-nowrap">
                (
                {/* Alvo de toque ≈34px (texto 22px + ::after 6px acima/abaixo), sem mexer no layout;
                    space-y-3 entre as linhas evita que alvos vizinhos se sobreponham. */}
                <LinkOut
                  href={m.sourceUrl}
                  newTabLabel={ui.opensNewTab}
                  aria-label={`${s.source}: ${m.value} ${m.label} ${ui.opensNewTab}`}
                  className="relative text-papel-300 after:absolute after:-inset-x-1.5 after:-inset-y-1.5 after:content-['']"
                >
                  {s.source}
                </LinkOut>
                )
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {metrics.length && note?.length ? (
        <div className="mt-3 space-y-1 pl-4 text-sm text-papel-400">
          {note.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      ) : null}

      {/* As tecnologias além das 5 da linha ("+N"): a lista completa fica legível aqui. */}
      {restStack.length ? (
        <div className="mt-6">
          {/* Sem número: o filtro pode promover uma delas para os chips da linha (e o "+N" muda). */}
          <p className="text-sm text-papel-400">{s.otherTech}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={s.otherTech}>
            {restStack.map((t) => (
              <li
                key={t}
                className="inline-flex items-center gap-1.5 rounded-control border border-linha-700 px-2 py-0.5 text-sm text-papel-400"
              >
                <TechIcon name={t} />
                {t}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {entry.links?.length ? (
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {entry.links.map((l) => (
            <li key={l.href}>
              <LinkOut href={l.href} newTabLabel={ui.opensNewTab} aria-label={l.ariaLabel} className="min-h-11">
                {l.label}
              </LinkOut>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export default async function ExperienceSection({ dict, lang }: SectionProps) {
  const { experience } = dict;
  const ui = getUiStrings(lang);
  const s = getLedgerStrings(lang);

  const label = experience.more?.label;

  // A nota sobre a origem dos números aparece uma vez: na 1ª empresa com números com fonte.
  const noteAt = experience.entries.find((e) => e.metrics?.some((m) => m.sourceUrl))?.id;

  const rows: LedgerRow[] = experience.entries.map((e) => {
    const brand = brandForExperience(e.id);
    const details = (
      <Details entry={e} ui={ui} s={s} lang={lang} note={e.id === noteAt ? experience.more?.body : undefined} />
    );
    return {
      id: e.id,
      brand: brand?.id,
      company: e.company,
      role: e.role,
      period: e.period,
      context: e.context,
      summary: e.summary,
      // Faixa do Vitor: só texto, sem data-count (o countable vale só para `metrics`).
      estimate: e.estimate,
      stack: e.stack,
      demo: e.demo,
      // Logo de lib/brands.ts (V2): "image" com as cores do arquivo, "mask" pintado com bg-brand.
      logo: brand ? (
        <LedgerLogo asset={brand.logo} height={Math.min(LOGO_H, Math.floor(brand.logo.h / 2))} />
      ) : null,
      // Sem rótulo no dicionário, os detalhes ficam à vista (nada some).
      details: label ? (
        <Disclosure
          id={`experiencia-${e.id}-detalhes`}
          // Nome acessível distinto por linha ("Ver resultados — Estoca").
          summary={
            <>
              {label}
              <span className="sr-only"> — {e.company}</span>
            </>
          }
          // data-instant: a linha citada abre sem animar, para a rolagem medir a altura final.
          // overflow-clip-margin: o anel de foco dos links não é cortado pelo clip da altura animada.
          className="mt-4 [&::details-content]:[overflow-clip-margin:0.5rem] data-instant:[&::details-content]:transition-none!"
          contentClassName="pt-2 pb-2"
        >
          {details}
        </Disclosure>
      ) : (
        <div className="mt-6">{details}</div>
      ),
    };
  });

  // Itens de especialidade que casam (igualdade exata) com um chip de alguma linha viram filtro.
  const techs = new Set(experience.entries.flatMap((e) => e.stack));

  return (
    <section id="experiencia" aria-labelledby="experiencia-titulo" className="section-y">
      <div className="max-w-column">
        <h2
          id="experiencia-titulo"
          className="text-3xl font-bold [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {experience.title}
        </h2>
        {experience.lead ? <p className="measure mt-4 text-md text-papel-300">{experience.lead}</p> : null}
      </div>

      <div className="mt-10">
        <Ledger
          lang={lang}
          rows={rows}
          filterLabel={experience.filter.label}
          allLabel={experience.filter.all}
          showDemo={experience.showDemo}
          hideDemo={experience.hideDemo}
          skills={<Skills skills={experience.skills} techs={techs} s={s} />}
        />
      </div>
    </section>
  );
}
