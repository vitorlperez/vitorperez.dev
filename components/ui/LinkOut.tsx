import { ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

export type LinkOutProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel"> & {
  href: string;
  children: ReactNode;
  /** Texto para leitor de tela, ex.: "(abre em nova aba)" — vem de getUiStrings(lang).opensNewTab. */
  newTabLabel: string;
};

/** Link externo: nova aba, rel seguro, ícone ↗ decorativo + aviso para leitor de tela. */
export function LinkOut({ href, children, newTabLabel, className, ...rest }: LinkOutProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cx(
        "inline-flex items-center gap-1 text-papel-50 underline decoration-controle-500 underline-offset-4 " +
          "transition-colors duration-(--duration-micro) hover:text-barro-300 hover:decoration-barro-300",
        className,
      )}
      {...rest}
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
      <span className="sr-only"> {newTabLabel}</span>
    </a>
  );
}
