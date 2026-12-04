import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/components/ui/cx";

const motion = "duration-(--duration-ui) ease-standard motion-reduce:transition-none";

/**
 * P2 (direcao-motion.md): link externo de seção, não CTA ocre. Marca-texto cresce sob o rótulo e
 * a seta vai (3px,-3px) no hover/foco. Nova aba com rel seguro; o aviso fica em sr-only dentro do
 * link (o nome acessível é o texto visível + aviso; nunca sobrescrever com aria-label).
 * Usado por Curiosidades (canal) e Fluxo com IA (Herdr).
 */
export function LinkP2({
  href,
  children,
  extra,
  newTabLabel,
}: {
  href: string;
  children: ReactNode;
  /** Texto de máquina ao lado do rótulo (ex.: @handle), em mono. */
  extra?: string;
  newTabLabel: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1"
    >
      <span className="inline-flex items-center gap-1 text-md font-medium text-papel-50">
        <span
          className={cx(
            "bg-[linear-gradient(var(--color-marca-900),var(--color-marca-900))] bg-[length:0%_100%] bg-no-repeat box-decoration-clone",
            "transition-[background-size] group-hover:bg-[length:100%_100%] group-focus-visible:bg-[length:100%_100%]",
            motion,
          )}
        >
          {children}
        </span>
        <ArrowUpRight
          aria-hidden="true"
          strokeWidth={1.75}
          className={cx(
            "size-4 shrink-0 text-papel-400 transition-[translate,color]",
            "group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:text-barro-400",
            "group-focus-visible:translate-x-[3px] group-focus-visible:-translate-y-[3px] group-focus-visible:text-barro-400",
            motion,
          )}
        />
      </span>
      {extra ? <span className="font-mono text-sm text-papel-300">{extra}</span> : null}
      <span className="sr-only"> {newTabLabel}</span>
    </a>
  );
}
