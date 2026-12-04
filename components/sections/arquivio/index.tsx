import ArquivioDemo from "@/components/demos/arquivio";
import { ArquivioCaption, ArquivioPoster } from "@/components/demos/arquivio/ArquivioFallback";
import ArchitectureDiagram from "./ArchitectureDiagram";
import type { CSSProperties } from "react";
import { Chip } from "@/components/ui/Chip";
import { Dialog } from "@/components/ui/Dialog";
import { Disclosure } from "@/components/ui/Disclosure";
import { LinkOut } from "@/components/ui/LinkOut";
import demoEn from "@/content/demos/arquivio/en";
import demoPt from "@/content/demos/arquivio/pt";
import uiEn from "@/content/demos/arquivio/ui-en";
import uiPt from "@/content/demos/arquivio/ui-pt";
import type { SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";

/**
 * Arquivio, destaque principal (direcao.md §5.2, esteira E5). Server component: texto, stack,
 * link do repo e diagrama vão como HTML; só a demo é ilha cliente, carregada perto da viewport.
 * V5 (direcao-v2 §3.2): à vista, título, linha-guia, 1 frase, 5 chips + "+N" e o link; os 2
 * parágrafos, as demais tecnologias e o diagrama A2 ficam em "Como o Arquivio funciona"
 * (Disclosure, abre sem JS).
 * V7 (direcao-v2 §4.3): a janela mostra a imagem de exemplo (pôster 16:10, a mesma tela em que a
 * demo abre); "Abrir demo interativa" ou a chegada perto da viewport (janela larga) troca o pôster
 * pela cópia adaptada da UI real no mesmo retângulo. "Ampliar imagem" abre o 3º e último modal.
 */

/** Chips de stack à vista (§3.2: 5 + "+N"). */
const STACK_SHOWN = 5;

export default async function ArquivioSection({ dict, lang }: SectionProps) {
  const { arquivio } = dict;
  const demo = lang === "pt" ? demoPt : demoEn;
  const poster = (lang === "pt" ? uiPt : uiEn).poster;
  const ui = getUiStrings(lang);
  const { more } = arquivio;
  // Sem o `more`, tudo fica à vista como antes (nada some).
  const shown = more ? arquivio.stack.slice(0, STACK_SHOWN) : arquivio.stack;
  const rest = arquivio.stack.slice(shown.length);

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
          {shown.map((s, i) => (
            <li key={s} style={{ "--i": i } as CSSProperties}>
              <Chip>{s}</Chip>
            </li>
          ))}
          {rest.length ? (
            // A lista completa está em "Como o Arquivio funciona"; aqui só a contagem.
            <li style={{ "--i": shown.length } as CSSProperties} className="inline-flex items-center px-1 text-sm text-papel-400 tabular-nums">
              <span aria-hidden="true">+{rest.length}</span>
              <span className="sr-only">{rest.join(", ")}</span>
            </li>
          ) : null}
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
        {more ? (
          <Disclosure summary={more.label} className="mt-4">
            <div className="measure space-y-4 text-base text-papel-300">
              {more.body?.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {rest.length ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {arquivio.stack.map((s) => (
                  <li key={s}>
                    <Chip>{s}</Chip>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-8 pb-2">
              <ArchitectureDiagram strings={arquivio.architecture} nodes={demo.architecture.nodes} titleHidden />
            </div>
          </Disclosure>
        ) : null}
      </div>

      {/* A3: a janela entra como bloco; o spotlight (M3) vem do DemoFrame. A demo é ilha lazy, então
          o data-reveal fica neste wrapper do servidor, que existe quando o runtime sobe. */}
      <div data-reveal="block" className="mt-12">
        <ArquivioDemo
          lang={lang}
          openLabel={poster.open}
          loadingLabel={poster.loading}
          poster={<ArquivioPoster lang={lang} alt={poster.alt} />}
          caption={<ArquivioCaption data={demo} />}
          zoom={
            <Dialog id="arquivio-imagem" title={poster.zoomTitle} triggerLabel={poster.zoom} closeLabel={poster.close} headingLevel={3}>
              {/* No celular a imagem a 343px não ganha nada ampliada: aqui ela fica com 800px numa faixa de
                  rolagem lateral (com nome e foco, para teclado); a partir de sm, ocupa a largura. */}
              <p className="mb-2 text-sm text-papel-300 sm:hidden">{poster.zoomHint}</p>
              <div role="region" aria-label={poster.zoomScroll} tabIndex={0} className="max-w-full overflow-x-auto rounded-control">
                <ArquivioPoster lang={lang} alt={poster.alt} sizes="(min-width: 100rem) 1600px, (min-width: 40rem) 100vw, 800px" className="block h-auto w-full max-sm:w-[50rem] max-sm:max-w-none" />
              </div>
            </Dialog>
          }
        />
      </div>

      {more ? null : (
        <div className="mt-16">
          <ArchitectureDiagram strings={arquivio.architecture} nodes={demo.architecture.nodes} />
        </div>
      )}
    </section>
  );
}
