import type { ButtonHTMLAttributes } from "react";
import { cx } from "./cx";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md";

const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control font-medium " +
  "transition-colors duration-(--duration-micro) ease-standard " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  // Ocre: no máximo um CTA grande por tela (§2.1).
  primary: "bg-barro-400 text-rio-950 hover:bg-barro-300",
  secondary: "border border-controle-500 text-papel-50 hover:border-papel-300 hover:bg-rio-900",
  ghost: "text-papel-300 hover:bg-rio-900 hover:text-papel-50",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 text-sm",
  md: "px-4 text-base",
};

/** Classes do botão, para reaproveitar em <a> ou <Link>. */
export function buttonClasses(variant: ButtonVariant = "secondary", size: ButtonSize = "md", extra?: string) {
  return cx(base, variants[variant], sizes[size], extra);
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant = "secondary", size = "md", className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...rest} />;
}
