import { existsSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { LinkOut } from "@/components/ui/LinkOut";
import type { ExperienceEntry, SectionProps } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings, type UiStrings } from "@/lib/i18n/ui";
import Ledger, { type LedgerRow } from "./Ledger";
import { getLedgerStrings, type LedgerStrings } from "./strings";

/**
 * Experiência (direcao.md §5.3, esteira E6). Server component: período, empresa, destaques,
 * números públicos e links saem como HTML; a ilha `Ledger` só cuida de abrir/fechar, do
 * filtro por tecnologia e de montar a demo da empresa.
 */

const PUBLIC = join(process.cwd(), "public");

/** Só caminhos simples de SVG dentro de /media (sem "..", aspas ou parênteses que quebrem o url()). */
const LOGO_SRC = /^\/media\/[\w/-]+\.svg$/;
/** Proporção padrão de um wordmark quando o SVG não declara viewBox nem width/height. */
const DEFAULT_RATIO = 4;

/**
 * Logo monocromático (arquivo próprio em public/, E11). Nada do SVG vai para o HTML: o arquivo é
 * servido como imagem e pintado com currentColor via mask-image no Ledger. Do arquivo só se lê
 * a proporção (viewBox ou width/height), no build. Sem arquivo → nome da empresa em texto.
 */
function logoInfo(src: string | undefined): LedgerRow["logo"] {
  if (!src || !LOGO_SRC.test(src)) return null;
  const file = join(PUBLIC, src);
  if (!file.startsWith(PUBLIC + sep) || !existsSync(file)) return null;
  const head = readFileSync(file, "utf8").slice(0, 4096);
  const vb = head.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  const w = Number(vb?.[1] ?? head.match(/\bwidth\s*=\s*["']([\d.]+)/i)?.[1]);
  const h = Number(vb?.[2] ?? head.match(/\bheight\s*=\s*["']([\d.]+)/i)?.[1]);
  const ratio = w > 0 && h > 0 ? w / h : DEFAULT_RATIO;
  return { src, ratio: Math.round(ratio * 1000) / 1000 };
}

/** Separadores de milhar e decimal de cada idioma, como o conteúdo escreve ("6.000+" / "6,000+"). */
const SEP: Record<Lang, { group: string; decimal: string }> = {
  pt: { group: ".", decimal: "," },
  en: { group: ",", decimal: "." },
};

/**
 * X3 (direcao-motion.md): separa "US$ 10 mi" em prefixo, número e sufixo para o contador do runtime.
 * Devolve null quando o valor não tem exatamente um número (fica estático).
 */
function countable(value: string, lang: Lang) {
  const m = value.match(/^([^\d]*)(\d(?:[\d.,]*\d)?)([^\d]*)$/);
  if (!m) return null;
  const [, prefix = "", digits = "", suffix = ""] = m;
  const { group, decimal } = SEP[lang];
  const [int = "", frac = ""] = digits.split(decimal);
  const n = Number(`${int.split(group).join("")}${frac ? `.${frac}` : ""}`);
  if (!Number.isFinite(n) || digits.split(decimal).length > 2) return null;
  return { prefix, digits, suffix, n, dec: frac.length, grouped: int.includes(group) };
}

/**
 * Valor de uma métrica. O 1º número de cada empresa conta de 0 até ele (X3): o texto real fica no
 * fluxo (lido pelo leitor de tela e reservando a largura final) e a contagem é uma cópia aria-hidden
 * por cima. Sem JS ou com reduced-motion, a cópia nem aparece (globals.css, bloco E12-c).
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

function Details({ entry, ui, s, lang }: { entry: ExperienceEntry; ui: UiStrings; s: LedgerStrings; lang: Lang }) {
  const metrics = entry.metrics?.filter((m) => m.sourceUrl) ?? [];
  return (
    <>
      {entry.highlights.length ? (
        <>
          <h4 className="sr-only">{s.highlightsLabel}</h4>
          <ul className="measure space-y-2.5 text-base text-papel-300">
            {entry.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-controle-500" />
                <span>{h}</span>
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

  const rows: LedgerRow[] = experience.entries.map((e) => ({
    id: e.id,
    company: e.company,
    role: e.role,
    period: e.period,
    location: e.location,
    summary: e.summary,
    stack: e.stack,
    demo: e.demo,
    logo: logoInfo(e.logo?.src),
    details: <Details entry={e} ui={ui} s={s} lang={lang} />,
  }));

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
        />
      </div>
    </section>
  );
}
