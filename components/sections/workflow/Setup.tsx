import { ChevronDown } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { cx } from "@/components/ui/cx";
import type { LinkItem, SiteDict } from "@/content/site/types";
import type { getUiStrings } from "@/lib/i18n/ui";
import { LinkP2 } from "../curiosities/LinkP2";
import { RuleHeading, fadeSiblings, row } from "./ledger";

type Workflow = SiteDict["workflow"];

/** Linhas do prompt mostradas com o <details> fechado (o resto fica atrás do summary). */
const PREVIEW_LINES = 4;

/**
 * Bloco de código de shell: mono, superfície rio-900 (afundada sob o rio-950 da página). Sem quebra:
 * `curl -fsSL` + URL quebrados pareceriam dois comandos. A linha longa rola dentro do próprio <pre>
 * (focável e nomeado pelo rótulo do passo), nunca a página.
 */
const codeBlock =
  "min-w-0 overflow-x-auto rounded-control border border-linha-700 bg-rio-900 px-4 py-3 font-mono text-sm leading-relaxed whitespace-pre";

/**
 * "Reproduza o meu setup" (E10f). Server Component: passos e skills em ledger, prompt literal num
 * <details> com pré-visualização. A única ilha de JS é o CopyButton (o mesmo chunk do Contato, +0 B).
 * V5: mora no modal "Reproduzir meu setup" (`inDialog`): o título é o do <dialog> e as linhas não
 * têm o reveal X1 (o modal já tem a própria entrada).
 */
export function WorkflowSetup({
  setup,
  skills,
  herdrLinks,
  ui,
  inDialog = false,
}: {
  setup: NonNullable<Workflow["setup"]>;
  skills?: Workflow["skills"];
  herdrLinks: LinkItem[];
  ui: ReturnType<typeof getUiStrings>;
  inDialog?: boolean;
}) {
  const { prompt } = setup;
  const lines = prompt.text.split("\n");
  const preview = lines.slice(0, PREVIEW_LINES).join("\n");
  // Repo do harness + o Herdr oficial (herdr.dev), sem repetir o mesmo href.
  const links = [setup.repo, ...herdrLinks.filter((l) => l.href !== setup.repo.href)];
  const reveal = (i: number) => (inDialog ? {} : row(i));

  return (
    <div className={inDialog ? undefined : "mt-14"}>
      {inDialog ? null : <RuleHeading id="fluxo-setup">{setup.title}</RuleHeading>}
      <p className={cx("measure text-base text-papel-300", !inDialog && "mt-4")}>{setup.lead}</p>

      {/* Sequência real (instalar → clonar → conferir → usar): o número vem do próprio rótulo. */}
      <ol className="mt-6 border-b border-linha-700">
        {setup.steps.map((s, i) => (
          <li key={s.label} {...reveal(i)} className="min-w-0 border-t border-linha-700 py-4">
            <p id={`fluxo-setup-passo-${i + 1}`} className="font-medium text-papel-50">
              {s.label}
            </p>
            {/* Rótulo + código empilhados: a coluna inteira (44rem) cabe as linhas de comando. */}
            {/* role=group: <pre> tem role genérico, que não pode ter nome (ARIA 1.2). group e não region: 5 landmarks seriam ruído. */}
            <pre
              tabIndex={0}
              role="group"
              aria-labelledby={`fluxo-setup-passo-${i + 1}`}
              className={cx(codeBlock, "mt-3 text-papel-50")}
            >
              <code>{s.code}</code>
            </pre>
          </li>
        ))}
      </ol>

      {skills?.length ? (
        <dl className={cx("mt-6 border-b border-linha-700", fadeSiblings)}>
          {skills.map((sk, i) => (
            <div
              key={sk.name}
              {...reveal(i)}
              className="border-t border-linha-700 py-4 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-x-8"
            >
              {/* Nome de skill é identificador de máquina: mono permitido (§2.2). */}
              <dt className="font-mono text-sm leading-7 text-papel-50">{sk.name}</dt>
              <dd className="mt-1 text-papel-300 lg:mt-0">{sk.description}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {/*
        Prompt longo: recolhido, com as primeiras linhas visíveis; copiar não exige abrir.
        Sem overflow-hidden no cartão (ele cortava o anel de foco); summary e <pre> ocupam a largura
        toda, então o anel deles vai para dentro (offset negativo; `!` porque o :focus-visible global
        de globals.css fica fora de layer e venceria a utilidade) e acompanha o raio do cartão.
      */}
      <div className="group/prompt mt-8 min-w-0 rounded-window border border-linha-700 bg-rio-900">
        <details className="group/details">
          <summary
            className={cx(
              "flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 sm:px-6",
              "rounded-t-[calc(var(--radius-window)-1px)] focus-visible:outline-offset-[-4px]!",
              "[&::-webkit-details-marker]:hidden",
            )}
          >
            <h4 className="text-md font-semibold tracking-tight text-papel-50 [font-stretch:92%]">{prompt.title}</h4>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5 shrink-0 text-papel-300 transition-transform duration-(--duration-ui) ease-standard group-open/details:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <pre
            tabIndex={0}
            role="region"
            aria-label={prompt.title}
            className="max-h-[28rem] focus-visible:outline-offset-[-4px]! overflow-y-auto border-t border-linha-700 px-4 py-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-papel-300 [overflow-wrap:anywhere] sm:px-6"
          >
            {prompt.text}
          </pre>
        </details>

        {/* Pré-visualização: só visual (o texto completo está no <details>), some quando ele abre. */}
        <pre
          aria-hidden="true"
          className={cx(
            "max-h-32 overflow-hidden border-t border-linha-700 px-4 pt-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-papel-300 [overflow-wrap:anywhere] sm:px-6",
            "[mask-image:linear-gradient(to_bottom,var(--color-papel-50)_45%,transparent)] group-has-[details[open]]/prompt:hidden",
          )}
        >
          {preview}
        </pre>

        <div className="flex flex-wrap items-center gap-3 border-t border-linha-700 px-4 py-3 sm:px-6">
          <CopyButton
            value={prompt.text}
            label={prompt.copyLabel}
            copiedLabel={ui.copied}
            failedLabel={ui.copyFailed}
            variant="secondary"
            size="sm"
          />
        </div>
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <LinkP2 href={l.href} newTabLabel={ui.opensNewTab}>
              {l.label}
            </LinkP2>
          </li>
        ))}
      </ul>
    </div>
  );
}
