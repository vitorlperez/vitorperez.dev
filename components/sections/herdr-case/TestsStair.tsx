import type { CSSProperties } from "react";

/**
 * Escada dos testes (c.4): 6 barras HTML com altura por variável CSS (--v = valor / maior valor) e o
 * valor escrito sobre cada uma. Sem eixo, sem lib, sem animação; o leitor de tela lê a lista.
 */
export function TestsStair({ label, steps, caption }: { label: string; steps: number[]; caption: string }) {
  const max = Math.max(...steps);
  return (
    <figure className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] sm:items-end">
      <ol aria-label={label} className="case-stair">
        {steps.map((v, i) => (
          <li key={`${v}-${i}`} style={{ "--v": v / max } as CSSProperties} data-last={i === steps.length - 1 ? "" : undefined}>
            <span className="text-sm font-semibold text-papel-50 tabular-nums">{v}</span>
            <span aria-hidden="true" className="case-stair-bar" />
          </li>
        ))}
      </ol>
      <figcaption className="text-papel-300">
        <span className="block font-semibold text-papel-50">{label}</span>
        {caption}
      </figcaption>
    </figure>
  );
}
