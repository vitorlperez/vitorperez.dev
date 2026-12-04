import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cx } from "./cx";

export type DisclosureProps = {
  /** Rótulo do <summary>: verbo + objeto, com contagem quando ajuda ("Ver 5 destaques"). */
  summary: ReactNode;
  /** Conteúdo que continua o mesmo item (até ~120 palavras). */
  children: ReactNode;
  /** Grupo exclusivo (só um aberto por vez). Não usar no ledger: lá se comparam duas empresas. */
  name?: string;
  /** Abre já expandido. */
  defaultOpen?: boolean;
  id?: string;
  className?: string;
  summaryClassName?: string;
  /** Classes do bloco de conteúdo (padrão: mt-3). */
  contentClassName?: string;
};

/**
 * Expandir no lugar (direcao-v2.md §3.3): <details>/<summary> nativos, server component, 0 JS.
 * Teclado (Enter/Espaço), estado no leitor de tela e abrir pela busca da página são do navegador.
 * Altura anima com ::details-content + interpolate-size (padrão P3 de projects/index.tsx); sem
 * suporte, abre na hora. Com reduced-motion, nada anima (altura e chevron trocam de estado na hora).
 */
export function Disclosure({
  summary,
  children,
  name,
  defaultOpen,
  id,
  className,
  summaryClassName,
  contentClassName,
}: DisclosureProps) {
  return (
    <details
      id={id}
      name={name}
      open={defaultOpen}
      className={cx(
        "[interpolate-size:allow-keywords]",
        "[&::details-content]:h-0 [&::details-content]:overflow-clip open:[&::details-content]:h-auto",
        "motion-safe:[&::details-content]:transition-[height,content-visibility] motion-safe:[&::details-content]:[transition-behavior:allow-discrete] motion-safe:[&::details-content]:duration-(--duration-ui) motion-safe:[&::details-content]:ease-standard",
        className,
      )}
    >
      <summary
        className={cx(
          "flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-control text-base font-medium text-papel-300",
          "transition-colors duration-(--duration-micro) ease-standard hover:text-papel-50 [&::-webkit-details-marker]:hidden",
          summaryClassName,
        )}
      >
        {summary}
        {/* Seletor direto (details[open] > summary > svg): um Disclosure dentro de outro não gira junto. */}
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-(--duration-ui) motion-safe:ease-standard [details[open]>summary>&]:rotate-180"
        />
      </summary>
      <div className={contentClassName ?? "mt-3"}>{children}</div>
    </details>
  );
}
