import type { CSSProperties } from "react";
import type { SiteDict } from "@/content/site/types";
import type { ArquivioDemoData } from "@/content/demos/arquivio/types";

type Props = {
  strings: SiteDict["arquivio"]["architecture"];
  nodes: ArquivioDemoData["architecture"]["nodes"];
  /** Dentro do Disclosure "Como o Arquivio funciona" o título repetiria o rótulo: só para leitor de tela. */
  titleHidden?: boolean;
};

/**
 * Seta do fluxo, para baixo. Decorativa. A haste (.arq-stem) é escondida quando o fio contínuo do
 * A2 está ativo; a ponta fica sempre, para o sentido do fluxo continuar legível.
 */
function Connector() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="ml-6 size-5 shrink-0 rotate-90 text-controle-500"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path className="arq-stem" d="M3 12h17" />
      <path d="M14 6l6 6-6 6" />
    </svg>
  );
}

/**
 * Diagrama de arquitetura do Arquivio (§5.2): conectores → filas → banco → API → interface.
 * Desenhado em HTML + SVG (texto real, legível de 360px a 1440px). A figura é descrita pelo
 * texto alternativo do conteúdo (aria-describedby) e a lista ordenada já é lida em sequência.
 *
 * A2 (E12-c, direcao-motion.md §Arquivio): `.arq-wire` é um fio vertical no eixo das setas que se
 * desenha (scaleY) enquanto o diagrama atravessa a tela, e `.arq-packet` é o ponto ocre na ponta
 * dele, passando por trás das caixas; a caixa da vez acende a borda (`.arq-node::after`, opacity).
 * Tudo em globals.css (bloco E12-c): scroll-driven onde há `animation-timeline`, senão 1,6s por
 * tempo depois do reveal (`data-reveal="block"` do wrapper). Sem JS ou com reduced-motion, o fio e
 * o pacote nem existem e as setas ficam inteiras.
 */
export default function ArchitectureDiagram({ strings, nodes, titleHidden = false }: Props) {
  return (
    <figure aria-labelledby="arquivio-arq-titulo" aria-describedby="arquivio-arq-alt" className="w-full max-w-demo">
      <figcaption>
        <h3 id="arquivio-arq-titulo" className={titleHidden ? "sr-only" : "text-xl font-semibold text-papel-50"}>
          {strings.title}
        </h3>
        <p id="arquivio-arq-alt" className="sr-only">
          {strings.alt}
        </p>
      </figcaption>
      <div data-reveal="block" style={{ "--count": nodes.length } as CSSProperties} className={`arq relative max-w-column ${titleHidden ? "mt-2" : "mt-6"}`}>
        <span aria-hidden="true" className="arq-wire" />
        <span aria-hidden="true" className="arq-packet" />
        <ol className="flex flex-col gap-1.5">
          {nodes.map((node, i) => (
            <li key={node.title} className="flex flex-col gap-1.5">
              {i > 0 ? <Connector /> : null}
              <div
                style={{ "--n": i } as CSSProperties}
                className="arq-node relative rounded-control border border-linha-700 bg-rio-900 px-4 py-3 sm:flex sm:items-baseline sm:gap-4"
              >
                <p className="font-semibold text-papel-50 sm:w-28 sm:shrink-0">{node.title}</p>
                <p className="mt-0.5 text-sm text-papel-300 sm:mt-0">{node.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
