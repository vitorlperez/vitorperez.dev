import ArquivioDemo from "@/components/demos/arquivio";
import { ArquivioCaption, ArquivioReplica } from "@/components/demos/arquivio/ArquivioFallback";
import ArchitectureDiagram from "./ArchitectureDiagram";
import type { CSSProperties } from "react";
import { Chip } from "@/components/ui/Chip";
import { LinkOut } from "@/components/ui/LinkOut";
import demoEn from "@/content/demos/arquivio/en";
import demoPt from "@/content/demos/arquivio/pt";
import type { SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";

/**
 * Arquivio, destaque principal (direcao.md §5.2, esteira E5). Server component: texto, stack,
 * link do repo e diagrama vão como HTML; só a demo é ilha cliente, carregada perto da viewport.
 */
export default async function ArquivioSection({ dict, lang }: SectionProps) {
  const { arquivio } = dict;
  const demo = lang === "pt" ? demoPt : demoEn;
  const ui = getUiStrings(lang);

  return (
    <section id="arquivio" aria-labelledby="arquivio-titulo" className="section-y">
      <div className="max-w-column">
        {/* A1 (E12-c): título "line", abertura "block", chips sobem em sequência ("rise"). */}
        <h2
          id="arquivio-titulo"
          data-reveal="line"
          className="text-3xl font-bold [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {arquivio.title}
        </h2>
        <p data-reveal="block" className="mt-4 text-md text-papel-50 sm:text-lg">
          {arquivio.lead}
        </p>
        <div data-reveal="block" style={{ "--i": 1 } as CSSProperties} className="measure mt-6 space-y-4 text-base text-papel-300">
          {arquivio.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <ul data-reveal="rise" className="mt-6 flex flex-wrap gap-2">
          {arquivio.stack.map((s, i) => (
            <li key={s} style={{ "--i": i } as CSSProperties}>
              <Chip>{s}</Chip>
            </li>
          ))}
        </ul>
        {arquivio.links.length ? (
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {arquivio.links.map((l) => (
              <li key={l.href}>
                <LinkOut href={l.href} newTabLabel={ui.opensNewTab} aria-label={l.ariaLabel} className="min-h-11">
                  {l.label}
                </LinkOut>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* A3: a janela entra como bloco; o spotlight (M3) vem do DemoFrame. A demo é ilha lazy, então
          o data-reveal fica neste wrapper do servidor, que existe quando o runtime sobe. */}
      <div data-reveal="block" className="mt-12">
        <ArquivioDemo
          lang={lang}
          title={arquivio.demoTitle}
          fallback={<ArquivioReplica data={demo} title={arquivio.demoTitle} lang={lang} />}
          caption={<ArquivioCaption data={demo} />}
        />
      </div>

      <div className="mt-16">
        <ArchitectureDiagram strings={arquivio.architecture} nodes={demo.architecture.nodes} />
      </div>
    </section>
  );
}
