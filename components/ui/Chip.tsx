import type { ButtonHTMLAttributes, HTMLAttributes } from "react";
import { cx } from "./cx";

const chipBase =
  "inline-flex items-center gap-1.5 rounded-control border px-2.5 py-1 text-sm transition-colors duration-(--duration-micro)";

/** Chip estático (stack, tecnologia). */
export function Chip({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx(chipBase, "border-linha-700 text-papel-300", className)} {...rest} />;
}

export type ToggleChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  pressed: boolean;
};

/** Chip clicável (filtro, sugestão). Alvo ≥ 44px de altura; estado via aria-pressed. */
export function ToggleChip({ pressed, className, ...rest }: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cx(
        chipBase,
        "min-h-11 cursor-pointer",
        pressed
          ? "border-barro-400 bg-marca-900 text-papel-50"
          : "border-controle-500 text-papel-300 hover:border-papel-300 hover:text-papel-50",
        className,
      )}
      {...rest}
    />
  );
}
