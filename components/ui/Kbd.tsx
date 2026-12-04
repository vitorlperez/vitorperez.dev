import type { HTMLAttributes } from "react";
import { cx } from "./cx";

/** Tecla de atalho, ex.: <Kbd>/</Kbd>. */
export function Kbd({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cx(
        "inline-flex min-w-6 items-center justify-center rounded-control border border-linha-700 bg-rio-900 px-1.5 font-mono text-xs text-papel-400",
        className,
      )}
      {...rest}
    />
  );
}
