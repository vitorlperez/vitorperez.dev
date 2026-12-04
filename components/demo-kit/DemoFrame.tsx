import type { ReactNode } from "react";
import { cx } from "@/components/ui/cx";
import { FictionalBadge } from "./FictionalBadge";

export type DemoFrameProps = {
  /** Título da janela (acessível: nomeia a região). */
  title: string;
  /** Rótulo do selo — getUiStrings(lang).fictional. Sem rótulo, sem selo (demo com dados reais). */
  fictionalLabel?: string;
  /** Ações na barra da janela (ex.: <ResetButton/>). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

/**
 * Janela de demo: superfície rio-800, raio "window", sombra única de janela (§2.3).
 * Largura até --container-demo (60rem), sem scroll horizontal. data-spotlight (M3, E12): halo
 * ocre que segue o ponteiro e acende a borda perto dele (globals.css; `relative` ancora o halo).
 */
export function DemoFrame({ title, fictionalLabel, actions, children, className }: DemoFrameProps) {
  return (
    <section
      aria-label={title}
      data-spotlight=""
      className={cx(
        "relative w-full max-w-demo overflow-hidden rounded-window border border-linha-700 bg-rio-800 shadow-window",
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-linha-700 px-4 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <p className="truncate text-sm font-medium text-papel-300">{title}</p>
          {fictionalLabel ? <FictionalBadge label={fictionalLabel} /> : null}
        </div>
        {actions ? <div className="flex items-center gap-1">{actions}</div> : null}
      </header>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}
