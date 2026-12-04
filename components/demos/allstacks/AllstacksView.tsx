import { ChevronDown } from "lucide-react";
import { useId, type FormEvent, type Ref } from "react";
import { DemoFrame } from "@/components/demo-kit/DemoFrame";
import { ResetButton } from "@/components/demo-kit/ResetButton";
import { cx } from "@/components/ui/cx";
import type { AllstacksUi } from "@/content/demos/allstacks/types";
import { Chart } from "./Chart";
import type { AnswerModel } from "./engine";

/**
 * Markup da demo Allstacks (só no chunk lazy do idioma; nada disto vai para o First Load).
 * Toda área que muda de conteúdo tem altura reservada, então trocar de pergunta não mexe na janela:
 * - pergunta: 1 linha com reticências (<div>, não <p>: o `p { text-wrap: pretty }` global, fora de
 *   layer, vence o `white-space: nowrap` do `truncate`);
 * - frase: pior caso medido = 152 caracteres (resposta fora do repertório, PT) → 5 linhas até
 *   640px e 4 linhas acima (coluna de resposta ≥ ~440px também no layout de 2 colunas, só em xl);
 * - gráfico h-64; consulta: 6 linhas (h-40) numa coluna de 25rem, onde a linha mais longa (50
 *   caracteres mono) cabe; abaixo de xl ela quebra (pre-wrap) em vez de esconder texto.
 * Sem Framer: barras crescem com CSS (scale), e a regra global de reduced-motion zera a transição.
 */

export type Phase = 0 | 1 | 2;

export type ViewState = {
  input: string;
  error: boolean;
  answer: AnswerModel | null;
  /** 0 = nada perguntado · 1 = pergunta lida e consulta escrita, executando · 2 = resultado. */
  phase: Phase;
};

export const INITIAL_STATE: ViewState = { input: "", error: false, answer: null, phase: 0 };

/** Tempo da fase "executando" (um pouco mais que o `reveal`). */
export const RUN_MS = 560;
export const MAX_INPUT = 140;

export type ViewProps = {
  ui: AllstacksUi;
  resetLabel: string;
  fictionalLabel: string;
  state: ViewState;
  onInput?: (value: string) => void;
  onAsk?: (question: string, fromInput: boolean) => void;
  onReset?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  /** Anúncio do aria-live (vazio enquanto a consulta "executa"). */
  announce?: string;
};

const noop = () => {};

/**
 * Ação principal da demo (direcao-v2.md §1.3): fundo `brand` (tom de tela da empresa) com texto
 * rio-950, mesma geometria do Button. Hover clareia 18% para papel-50. O foco segue o anel ocre global.
 */
const brandAction =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control px-4 text-base font-medium " +
  "bg-brand text-rio-950 transition-colors duration-(--duration-micro) ease-standard " +
  "hover:bg-[color-mix(in_srgb,var(--brand,var(--color-barro-400))_82%,var(--color-papel-50))]";

const chip =
  "inline-flex min-h-11 cursor-pointer items-center rounded-control border px-3 py-2 text-left text-sm " +
  "transition-colors duration-(--duration-micro) ease-standard";

export function AllstacksView({
  ui,
  resetLabel,
  fictionalLabel,
  state,
  onInput = noop,
  onAsk = noop,
  onReset = noop,
  inputRef,
  announce = "",
}: ViewProps) {
  const id = useId();
  const inputId = `${id}q`;
  const hintId = `${id}hint`;
  const queryId = `${id}query`;
  const { input, error, answer, phase } = state;
  const asked = answer?.question ?? null;
  const chart = answer?.kind === "chart" ? answer : null;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onAsk(input, true);
  }

  let sentence = ui.emptyAnswer;
  if (answer) sentence = phase === 2 ? answer.sentence : ui.running;

  const read: [string, string][] = [
    [ui.slots.metric, chart ? chart.read.metric : "—"],
    [ui.slots.teams, chart ? chart.read.teams : "—"],
    [ui.slots.period, chart ? chart.read.period : "—"],
    [ui.slots.view, chart ? chart.read.view : "—"],
  ];

  return (
    <DemoFrame brand="allstacks" title={ui.title} fictionalLabel={fictionalLabel} actions={<ResetButton label={resetLabel} onReset={onReset} />}>
      <div className="flex flex-col gap-5">
        {/* Pergunta + sugestões */}
        <div>
          <form onSubmit={submit} noValidate>
            <label htmlFor={inputId} className="block text-sm text-papel-300">
              {ui.askLabel}
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                value={input}
                onChange={(e) => onInput(e.target.value)}
                placeholder={ui.placeholder}
                maxLength={MAX_INPUT}
                autoComplete="off"
                enterKeyHint="send"
                aria-invalid={error ? true : undefined}
                aria-describedby={hintId}
                className={cx(
                  "min-h-11 min-w-0 flex-1 rounded-control border bg-rio-950 px-3 text-base text-papel-50 placeholder:text-papel-400",
                  error ? "border-alerta-300" : "border-controle-500",
                )}
              />
              <button type="submit" className={cx(brandAction, "shrink-0")}>
                {ui.ask}
              </button>
            </div>
            {/* Linha reservada: o erro aparece sem empurrar a janela. */}
            <p id={hintId} className="mt-1 min-h-[1lh] text-sm text-alerta-300">
              {error ? ui.errEmpty : ""}
            </p>
          </form>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-sm text-papel-400">{ui.suggestionsLabel}</span>
            {ui.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onAsk(s, false)}
                aria-pressed={asked === s}
                className={cx(
                  chip,
                  asked === s
                    ? "border-brand bg-brand-wash text-papel-50"
                    : "border-controle-500 text-papel-300 hover:border-papel-300 hover:text-papel-50",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Conversa: pergunta → resposta (gráfico) | como foi lida → consulta */}
        <div className="border-t border-linha-700 pt-5">
          <p className="text-sm text-papel-400">{ui.questionLabel}</p>
          <div
            title={asked ?? undefined}
            className={cx("mt-1 min-w-0 truncate text-md", asked ? "text-papel-50" : "text-papel-400")}
          >
            {asked ? `“${asked}”` : ui.noQuestion}
          </div>

          <div className="mt-4 grid gap-6 xl:grid-cols-[minmax(0,1fr)_25rem]">
            <div className="min-w-0">
              <p className="text-sm text-papel-400">{ui.answerLabel}</p>
              <p
                className={cx(
                  "mt-1 min-h-[5lh] text-base text-pretty sm:min-h-[4lh]",
                  answer && phase === 2 ? "text-papel-50" : "text-papel-400",
                )}
              >
                {sentence}
              </p>
              <div className="mt-3 h-64">
                {chart && phase > 0 ? (
                  <Chart chart={chart.chart} shown={phase === 2} />
                ) : answer?.kind === "help" ? (
                  // 4 botões de até 2 linhas cabem nos 16rem reservados (gap-1.5), também a 360px.
                  <ul className="flex h-full flex-col gap-1.5 overflow-hidden">
                    {ui.suggestions.map((s) => (
                      <li key={s}>
                        <button
                          type="button"
                          onClick={() => onAsk(s, false)}
                          className={cx(chip, "w-full border-controle-500 text-papel-300 hover:border-papel-300 hover:text-papel-50")}
                        >
                          <span className="line-clamp-2">{s}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyChart />
                )}
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-4 border-linha-700 max-xl:border-t max-xl:pt-5 xl:border-l xl:pl-6">
              <div>
                <p className="text-sm text-papel-400">{ui.readLabel}</p>
                <dl className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                  {read.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-papel-400">{k}</dt>
                      <dd className={cx("truncate", chart ? "text-papel-50" : "text-papel-400")}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <details open className="group">
                <summary
                  className={cx(
                    "flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-control text-sm text-papel-300",
                    "hover:text-papel-50 [&::-webkit-details-marker]:hidden",
                  )}
                >
                  <span id={queryId}>{ui.queryLabel}</span>
                  <ChevronDown
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4 shrink-0 transition-transform duration-(--duration-ui) ease-standard group-open:rotate-180"
                  />
                </summary>
                {/* 6 linhas reservadas: a consulta mais longa cabe sem mexer na altura. */}
                <pre
                  tabIndex={0}
                  aria-labelledby={queryId}
                  className="mt-1 h-40 overflow-auto rounded-control border border-linha-700 bg-rio-950 px-3 py-2 font-mono text-xs leading-6 whitespace-pre-wrap text-papel-300 [overflow-wrap:anywhere]"
                >
                  <code>{chart ? chart.query.join("\n") : ui.queryEmpty}</code>
                </pre>
              </details>
            </div>
          </div>
        </div>

        <p className="text-xs text-papel-400">{ui.disclaimer}</p>

        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
      </div>
    </DemoFrame>
  );
}

/** Estado vazio do gráfico: só a grade, sem dados. Decorativo. */
function EmptyChart() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col">
      <span className="min-h-[2lh] text-sm" />
      <div className="mt-2 ml-9 flex flex-1 flex-col justify-between border-b border-l border-linha-700 pt-5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="border-t border-dashed border-linha-700" />
        ))}
        <span />
      </div>
      <span className="h-7 shrink-0" />
    </div>
  );
}
