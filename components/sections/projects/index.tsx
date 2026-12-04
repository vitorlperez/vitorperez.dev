import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { CSSProperties } from "react";
import { cx } from "@/components/ui/cx";
import type { LinkItem, ProjectEntry, SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";

/**
 * Outros projetos (direcao.md §5.4, esteira E10). Server component, zero JS: ledger compacto sem
 * numeração (não é sequência) e "Estudos antigos" num <details> nativo (P3).
 * Linha inteira clicável para o GitHub quando o projeto tem um único repositório (link esticado);
 * com mais de um repositório, cada um aparece como link próprio, para o nome não mentir o destino.
 */

const GITHUB_HOST = "github.com";

function isRepo(l: LinkItem) {
  try {
    return new URL(l.href).hostname === GITHUB_HOST;
  } catch {
    return false;
  }
}

/** Repositório para onde a linha inteira aponta, ou null se houver 0 ou 2+ repositórios. */
function rowTarget(p: ProjectEntry): LinkItem | null {
  const repos = p.links.filter(isRepo);
  return repos.length === 1 ? (repos[0] ?? null) : null;
}

const micro = "duration-(--duration-ui) ease-standard motion-reduce:transition-none";

/** Id do aviso "(abre em nova aba)" da seção, lido via aria-describedby pelo link de cada linha. */
const NEW_TAB_ID = "projetos-nova-aba";

type RowProps = { p: ProjectEntry; i: number; openApp: string; newTab: string; stackLabel?: string };

function Row({ p, i, openApp, newTab, stackLabel }: RowProps) {
  const target = rowTarget(p);
  const extra = target ? p.links.filter((l) => l !== target) : p.links;

  // P2: marca-texto cresce da esquerda sob o nome no hover/foco da linha; a seta vai (3px,-3px).
  const name = (
    <span
      className={cx(
        "bg-[linear-gradient(var(--color-marca-900),var(--color-marca-900))] bg-no-repeat bg-[length:0%_100%] box-decoration-clone",
        "transition-[background-size]",
        micro,
        target && "group-hover:bg-[length:100%_100%] group-has-[a[data-row]:focus-visible]:bg-[length:100%_100%]",
      )}
    >
      {p.name}
    </span>
  );

  return (
    <li
      data-reveal="row"
      data-spotlight=""
      style={{ "--i": i } as CSSProperties}
      className={cx(
        "relative border-t border-linha-700 py-5 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-8 md:py-6",
        target && "group",
      )}
    >
      <p className="text-sm text-papel-300 tabular-nums md:pt-1">{p.year}</p>

      <div className="mt-1 min-w-0 md:mt-0">
        <h3 className="text-lg font-semibold tracking-tight text-papel-50 [font-stretch:92%]">
          {target ? (
            <a
              href={target.href}
              target="_blank"
              rel="noopener noreferrer"
              data-row=""
              aria-label={target.ariaLabel}
              // O aviso de nova aba é descrição do link, não parte do nome do <h3>.
              aria-describedby={NEW_TAB_ID}
              // Link esticado: o ::after cobre a linha toda (alvo de toque = linha inteira).
              className="inline-flex items-center gap-1 after:absolute after:inset-0 after:content-['']"
            >
              {name}
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.75}
                className={cx(
                  "size-4 shrink-0 text-papel-400 transition-[translate,color]",
                  micro,
                  "group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:text-barro-400",
                )}
              />
              <span className="sr-only"> {target.label}</span>
            </a>
          ) : (
            name
          )}
        </h3>

        <p className="measure mt-1.5 text-base text-papel-300">{p.description}</p>
        <p className="mt-2 text-sm text-papel-400">
          {stackLabel ? <span className="sr-only">{stackLabel} </span> : null}
          {p.stack.join(", ")}
        </p>

        {extra.length ? (
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {extra.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={l.ariaLabel ? `${l.ariaLabel} ${newTab}` : undefined}
                  // Fica acima do link esticado da linha.
                  data-magnetic={l.label === openApp ? "" : undefined}
                  className={cx(
                    "relative z-10 inline-flex min-h-11 items-center gap-1 text-sm underline underline-offset-4 transition-colors",
                    micro,
                    l.label === openApp
                      ? "font-medium text-papel-50 decoration-barro-400 hover:text-barro-300"
                      : "text-papel-300 decoration-controle-500 hover:text-papel-50 hover:decoration-papel-300",
                  )}
                >
                  {l.label}
                  <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                  <span className="sr-only"> {newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

export default async function ProjectsSection({ dict, lang }: SectionProps) {
  const { projects } = dict;
  const ui = getUiStrings(lang);
  const current = projects.entries.filter((p) => !p.archived);
  const archived = projects.entries.filter((p) => p.archived);
  const row = (p: ProjectEntry, i: number) => (
    <Row key={p.id} p={p} i={i} openApp={projects.openApp} newTab={ui.opensNewTab} stackLabel={projects.stackLabel} />
  );

  return (
    <section id="projetos" aria-labelledby="projetos-titulo" className="section-y">
      <h2
        id="projetos-titulo"
        className="max-w-column text-3xl font-bold text-balance [font-stretch:90%] [font-variation-settings:'opsz'_96]"
      >
        {projects.title}
      </h2>
      {/* Alvo do aria-describedby dos links de linha (hidden: fora da leitura linear, mas ainda referenciável). */}
      <span id={NEW_TAB_ID} hidden>
        {ui.opensNewTab}
      </span>

      <div className="mt-10 max-w-demo">
        <ul className="border-b border-linha-700">{current.map(row)}</ul>

        {archived.length ? (
          // P3: altura anima via ::details-content + interpolate-size onde houver suporte; sem suporte
          // ou com reduced-motion, abre instantâneo. Fechado, o conteúdo segue achável (busca do navegador).
          <details
            className={cx(
              "group/estudos mt-6 [interpolate-size:allow-keywords]",
              "[&::details-content]:h-0 [&::details-content]:overflow-clip",
              "open:[&::details-content]:h-auto",
              "motion-safe:[&::details-content]:transition-[height,content-visibility] motion-safe:[&::details-content]:[transition-behavior:allow-discrete] motion-safe:[&::details-content]:duration-(--duration-ui) motion-safe:[&::details-content]:ease-standard",
            )}
          >
            <summary
              className={cx(
                "flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-control text-base font-medium text-papel-300",
                "transition-colors hover:text-papel-50 [&::-webkit-details-marker]:hidden",
                micro,
              )}
            >
              {projects.archivedLabel}
              <ChevronDown
                aria-hidden="true"
                strokeWidth={1.75}
                className={cx("size-4 shrink-0 transition-transform group-open/estudos:rotate-180", micro)}
              />
            </summary>
            <ul className="mt-4 border-b border-linha-700">{archived.map(row)}</ul>
          </details>
        ) : null}
      </div>
    </section>
  );
}
