import { ChevronDown } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { cx } from "@/components/ui/cx";
import type { SiteDict } from "@/content/site/types";
import type { getUiStrings } from "@/lib/i18n/ui";
import { LinkP2 } from "../curiosities/LinkP2";
import { RuleHeading } from "./ledger";

type Workflow = SiteDict["workflow"];

/** Linhas do prompt mostradas com o <details> fechado (o resto fica atrás do summary). */
const PREVIEW_LINES = 4;

/**
 * "Copie o meu setup" (#setup, direcao-v3-herdr.md §4). Server Component, à vista (sem modal):
 * título, texto curto, o cartão do prompt (<details> com pré-visualização) e os 2 links. A única
 * ilha de JS é o CopyButton (o mesmo chunk do Contato, +0 B). O id #setup fica no título, então
 * links antigos para #setup caem aqui.
 */
export function WorkflowSetup({ setup, ui }: { setup: NonNullable<Workflow["setup"]>; ui: ReturnType<typeof getUiStrings> }) {
  const { prompt } = setup;
  const preview = prompt.text.split("\n").slice(0, PREVIEW_LINES).join("\n");
  const links = setup.links ?? [setup.repo];

  return (
    <div className="mt-14">
      <RuleHeading id="setup">{setup.title}</RuleHeading>
      <p className="measure mt-4 text-base text-papel-300">{setup.lead}</p>

      {/*
        Prompt longo: recolhido, com as primeiras linhas visíveis; copiar não exige abrir.
        Sem overflow-hidden no cartão (ele cortava o anel de foco); summary e <pre> ocupam a largura
        toda, então o anel deles vai para dentro (offset negativo; `!` porque o :focus-visible global
        de globals.css fica fora de layer e venceria a utilidade) e acompanha o raio do cartão.
      */}
      <div className="group/prompt mt-6 min-w-0 rounded-window border border-linha-700 bg-rio-900">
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
