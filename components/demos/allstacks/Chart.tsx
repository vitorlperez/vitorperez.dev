import { useId, type CSSProperties } from "react";
import { cx } from "@/components/ui/cx";
import type { ChartModel } from "./engine";

/**
 * Rampa de `brand` (direcao-v2.md §1.3): o tom da empresa misturado ao fundo da janela (rio-800).
 * O destaque (`top`) vai a 100%; os outros pontos de 65% a 75% conforme o valor, todos ≥ 3:1 sobre
 * rio-800 (65% = 3,17:1, 75% = 3,78:1; v6-estado.md). O teto de 75% mantém o destaque ≥ 1,48:1
 * acima da maior barra comum (com 85% era 1,26:1 e a barra de destaque quase não se separava).
 * Resolve no elemento: dentro de [data-brand].
 */
const RAMP_MIN = 65;
const RAMP_SPAN = 10;
const rampColor = (pct: number) => `color-mix(in srgb, var(--brand, var(--color-barro-400)) ${pct}%, var(--color-rio-800))`;

/**
 * Gráfico feito à mão (sem lib): barras em HTML e linha em SVG, sobre a mesma grade.
 * O texto (marcas do eixo, rótulos, valores) é HTML, então fica com 12px legíveis em 390px em
 * vez de encolher junto com um viewBox. A parte desenhada é decorativa (aria-hidden); quem usa
 * leitor de tela recebe o título (figcaption) e a tabela alternativa (sr-only) com os mesmos dados.
 * `shown` = false desenha eixos e marcas com as barras recolhidas (consulta "executando").
 */
export function Chart({ chart, shown }: { chart: ChartModel; shown: boolean }) {
  const titleId = `${useId()}chart`;
  const n = chart.points.length;
  const pct = (v: number) => (v / chart.scale.top) * 100;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const max = Math.max(...chart.points.map((p) => p.value), 1);
  const ramp = (v: number) => rampColor(Math.round(RAMP_MIN + (RAMP_SPAN * v) / max));

  return (
    <figure aria-labelledby={titleId} className="flex h-full min-w-0 flex-col">
      <figcaption id={titleId} className="line-clamp-2 min-h-[2lh] text-sm text-papel-300 text-pretty">
        {chart.title}
      </figcaption>

      <div aria-hidden="true" className="mt-2 grid flex-1 grid-cols-[2.25rem_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_1.75rem]">
        {/* Marcas do eixo Y. pt-5 = folga para o valor da barra mais alta. */}
        <div className="relative pt-5">
          <div className="relative h-full">
            {chart.scale.ticks.map((t) => (
              <span
                key={t.value}
                style={{ bottom: `${pct(t.value)}%` }}
                className="absolute right-2 translate-y-1/2 text-xs text-papel-400 tabular-nums"
              >
                {t.display}
              </span>
            ))}
          </div>
        </div>

        <div className="relative border-b border-l border-controle-500 pt-5">
          <div className="relative h-full">
            {chart.scale.ticks.slice(1).map((t) => (
              <span
                key={t.value}
                style={{ bottom: `${pct(t.value)}%` }}
                className="absolute inset-x-0 border-t border-linha-700"
              />
            ))}

            {chart.type === "bar" ? (
              <div className="absolute inset-0 flex">
                {chart.points.map((p, i) => {
                  const h = pct(p.value);
                  const top = i === chart.top;
                  return (
                    <div
                      key={p.label}
                      style={{ "--d": `${i * 40}ms` } as CSSProperties}
                      className="relative flex-1"
                    >
                      <span
                        style={{ height: `${h}%`, backgroundColor: top ? undefined : ramp(p.value) }}
                        className={cx(
                          "absolute bottom-0 left-1/2 w-[min(3rem,56%)] -translate-x-1/2 rounded-t-[3px]",
                          "origin-bottom transition-[scale] duration-(--duration-reveal) ease-out-expo delay-(--d) motion-reduce:delay-0",
                          top && "bg-brand",
                          shown ? "scale-y-100" : "scale-y-0",
                        )}
                      />
                      <span
                        style={{ bottom: `${h}%` }}
                        className={cx(
                          "absolute left-1/2 -translate-x-1/2 pb-1 text-xs tabular-nums",
                          "transition-opacity duration-(--duration-ui) ease-standard delay-(--d) motion-reduce:delay-0",
                          top ? "font-semibold text-papel-50" : "text-papel-300",
                          shown ? "opacity-100" : "opacity-0",
                        )}
                      >
                        {p.display}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={cx(
                  "absolute inset-0 transition-opacity duration-(--duration-reveal) ease-out-expo",
                  shown ? "opacity-100" : "opacity-0",
                )}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                  <polyline
                    points={chart.points.map((p, i) => `${x(i)},${100 - pct(p.value)}`).join(" ")}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    style={{ stroke: rampColor(RAMP_MIN + RAMP_SPAN / 2) }}
                  />
                </svg>
                {chart.points.map((p, i) => {
                  const top = i === chart.top;
                  return (
                    <span key={p.label} style={{ left: `${x(i)}%`, bottom: `${pct(p.value)}%` }} className="absolute">
                      <span
                        style={top ? undefined : { backgroundColor: ramp(p.value) }}
                        className={cx(
                          "absolute top-0 left-0 -translate-1/2 rounded-full",
                          top ? "size-3 bg-brand" : "size-2",
                        )}
                      />
                      <span
                        className={cx(
                          "absolute bottom-1.5 left-0 -translate-x-1/2 text-xs tabular-nums",
                          top ? "font-semibold text-papel-50" : "text-papel-300",
                        )}
                      >
                        {p.display}
                      </span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <span />
        <div className="flex">
          {chart.points.map((p) => (
            <span key={p.label} className="flex-1 truncate px-0.5 pt-1.5 text-center text-xs text-papel-300">
              {p.label}
            </span>
          ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>{chart.title}</caption>
        <thead>
          <tr>
            <th scope="col">{chart.categoryHeader}</th>
            <th scope="col">{chart.valueHeader}</th>
          </tr>
        </thead>
        <tbody>
          {chart.points.map((p) => (
            <tr key={p.label}>
              <th scope="row">{p.label}</th>
              <td>{p.display}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
