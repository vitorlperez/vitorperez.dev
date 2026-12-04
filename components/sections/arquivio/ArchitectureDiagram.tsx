import type { SiteDict } from "@/content/site/types";
import type { ArquivioDemoData } from "@/content/demos/arquivio/types";

type Props = {
  strings: SiteDict["arquivio"]["architecture"];
  nodes: ArquivioDemoData["architecture"]["nodes"];
};

/** Seta do fluxo, para baixo. Decorativa. */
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
      <path d="M3 12h17M14 6l6 6-6 6" />
    </svg>
  );
}

/**
 * Diagrama de arquitetura do Arquivio (§5.2): conectores → filas → banco → API → interface.
 * Desenhado em HTML + SVG (texto real, legível de 360px a 1440px). A figura é descrita pelo
 * texto alternativo do conteúdo (aria-describedby) e a lista ordenada já é lida em sequência.
 */
export default function ArchitectureDiagram({ strings, nodes }: Props) {
  return (
    <figure aria-labelledby="arquivio-arq-titulo" aria-describedby="arquivio-arq-alt" className="w-full max-w-demo">
      <figcaption>
        <h3 id="arquivio-arq-titulo" className="text-xl font-semibold text-papel-50">
          {strings.title}
        </h3>
        <p id="arquivio-arq-alt" className="sr-only">
          {strings.alt}
        </p>
      </figcaption>
      <ol className="mt-6 flex max-w-column flex-col gap-1.5">
        {nodes.map((node, i) => (
          <li key={node.title} className="flex flex-col gap-1.5">
            {i > 0 ? <Connector /> : null}
            <div className="rounded-control border border-linha-700 bg-rio-900 px-4 py-3 sm:flex sm:items-baseline sm:gap-4">
              <p className="font-semibold text-papel-50 sm:w-28 sm:shrink-0">{node.title}</p>
              <p className="mt-0.5 text-sm text-papel-300 sm:mt-0">{node.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
