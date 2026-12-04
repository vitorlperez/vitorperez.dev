import { useId, type CSSProperties, type FormEvent, type ReactNode, type Ref } from "react";
import { DemoFrame } from "@/components/demo-kit/DemoFrame";
import { ResetButton } from "@/components/demo-kit/ResetButton";
import { cx } from "@/components/ui/cx";
import type { EstocaUi } from "@/content/demos/estoca/types";
import { activeLines, CODE, dbName, fill, finalPhase, hostOf, ROOT_DOMAIN, type Phase, type RouteResult } from "./engine";

/**
 * Markup da demo Estoca (só no chunk lazy, nunca no First Load).
 * Toda área que muda de conteúdo tem altura fixa (passos h-24, tabela h-53, código 6 linhas),
 * então enviar requests também não mexe na altura. Sem Framer: o "request viajando" é um
 * marcador com CSS transform (some no reduced-motion pela regra global do globals.css).
 */

export type ViewState = {
  input: string;
  error: "empty" | "invalid" | null;
  /** Request enviado (null = nenhum ainda). */
  result: RouteResult | null;
  phase: Phase;
  /** Passo (0–2) onde a moldura do request está. Fica parado quando ela some (fase 0). */
  marker: number;
};

export const INITIAL_SLUG = "acme";
export const INITIAL_STATE: ViewState = { input: INITIAL_SLUG, error: null, result: null, phase: 0, marker: 0 };

export type ViewProps = {
  ui: EstocaUi;
  /** Só os slugs são lidos aqui (atalhos); os pedidos chegam via `state.result`. */
  slugs: readonly string[];
  resetLabel: string;
  fictionalLabel: string;
  state: ViewState;
  onInput?: (value: string) => void;
  onSend?: (raw: string) => void;
  onReset?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  /** Caixa do resultado (o app rola até ela quando o request chega). */
  resultRef?: Ref<HTMLDivElement>;
  /** Anúncio do aria-live (vazio enquanto o request viaja). */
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
  "inline-flex min-h-11 cursor-pointer items-center rounded-control border px-3 text-sm " +
  "transition-colors duration-(--duration-micro) ease-standard";

export function EstocaView({
  ui,
  slugs,
  resetLabel,
  fictionalLabel,
  state,
  onInput = noop,
  onSend = noop,
  onReset = noop,
  inputRef,
  resultRef,
  announce = "",
}: ViewProps) {
  const id = useId();
  const hostId = `${id}host`;
  const hintId = `${id}hint`;
  const { input, error, result, phase } = state;
  const done = result !== null && phase === finalPhase(result);
  const lines = activeLines(phase, result);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSend(input);
  }

  return (
    <DemoFrame brand="estoca" title={ui.title} fictionalLabel={fictionalLabel} actions={<ResetButton label={resetLabel} onReset={onReset} />}>
      <div className="flex flex-col gap-6">
        {/* Endereço + atalhos */}
        <div>
          <form onSubmit={submit} noValidate>
            <label htmlFor={hostId} className="block text-sm text-papel-300">
              {ui.addressLabel}
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              {/* Tocar em qualquer ponto da moldura foca o campo (o teclado já chega direto no input). */}
              <div
                onClick={(e) => e.currentTarget.querySelector("input")?.focus()}
                className={cx(
                  "flex min-h-11 min-w-0 flex-1 cursor-text items-center rounded-control border bg-rio-950 px-3 font-mono text-sm",
                  "focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-barro-400",
                  error ? "border-alerta-300" : "border-controle-500",
                )}
              >
                <span aria-hidden="true" className="text-papel-400 max-sm:hidden">
                  https://
                </span>
                <input
                  ref={inputRef}
                  id={hostId}
                  value={input}
                  onChange={(e) => onInput(e.target.value)}
                  maxLength={63}
                  autoCapitalize="none"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="send"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={hintId}
                  // `size` acompanha o texto (fonte mono): o sufixo fica colado no subdomínio.
                  size={Math.max(input.length, 3)}
                  // O anel de foco é o da moldura (focus-within). O :focus-visible global não tem layer e
                  // venceria o utilitário outline-none, então o input zera o próprio anel aqui.
                  style={{ outline: "none" }}
                  className="h-11 min-w-[1ch] shrink bg-transparent text-papel-50 [field-sizing:content]"
                />
                <span aria-hidden="true" className="shrink-0 text-papel-400">
                  .{ROOT_DOMAIN}
                </span>
              </div>
              <button type="submit" className={cx(brandAction, "shrink-0")}>
                {ui.send}
              </button>
            </div>
            {/* Linha reservada (1 linha): o erro aparece sem empurrar a janela. */}
            <p id={hintId} className="mt-1 min-h-[1lh] text-sm text-alerta-300">
              {error === "empty" ? ui.errEmpty : error === "invalid" ? ui.errInvalid : ""}
            </p>
          </form>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-sm text-papel-400">{ui.shortcutsLabel}</span>
            {slugs.map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => onSend(slug)}
                className={cx(
                  chip,
                  "font-mono",
                  result?.slug === slug
                    ? "border-brand bg-brand-wash text-papel-50"
                    : "border-controle-500 text-papel-300 hover:border-papel-300 hover:text-papel-50",
                )}
              >
                {slug}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onSend(ui.missingSlug)}
              className={cx(
                chip,
                "border-dashed",
                result?.slug === ui.missingSlug
                  ? "border-alerta-300 text-papel-50"
                  : "border-controle-500 text-papel-300 hover:border-papel-300 hover:text-papel-50",
              )}
            >
              {ui.tryMissing}
            </button>
          </div>
        </div>

        {/* Caminho do request: 3 passos; vertical no mobile */}
        <Steps id={`${id}steps`} ui={ui} result={result} phase={phase} marker={state.marker} done={done} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <Result ui={ui} result={result} done={done} boxRef={resultRef} />
          <figure className="min-w-0">
            <figcaption className="text-sm text-papel-400">{ui.codeLabel}</figcaption>
            <pre className="mt-1.5 overflow-x-auto rounded-control border border-linha-700 bg-rio-950 py-2 font-mono text-xs leading-6 text-papel-300">
              <code>
                {CODE.map((line, i) => (
                  <span
                    key={i}
                    className={cx(
                      "flex gap-3 px-3 transition-colors duration-(--duration-ui) ease-standard",
                      lines.includes(i) && "bg-brand-wash text-papel-50",
                    )}
                  >
                    {/* Ativa: papel-300 (papel-400 sobre brand-wash dá 4,26:1, abaixo de AA). */}
                    <span
                      aria-hidden="true"
                      className={cx(
                        "w-3 shrink-0 select-none text-right tabular-nums",
                        lines.includes(i) ? "text-papel-300" : "text-papel-400",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="whitespace-pre">{line}</span>
                  </span>
                ))}
              </code>
            </pre>
          </figure>
        </div>

        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
      </div>
    </DemoFrame>
  );
}

function Steps({ id, ui, result, phase, marker, done }: { id: string; ui: EstocaUi; marker: number; result: RouteResult | null; phase: Phase; done: boolean }) {
  const notFound = result?.kind === "not_found";
  const reached = (step: number) => result !== null && phase >= step;

  const values: [string, string, string] = [
    reached(1) && result ? hostOf(result.slug) : "—",
    reached(2) && result ? `TENANTS.get("${result.slug}")` : "—",
    reached(3) && result ? dbName(result.slug) : "—",
  ];

  let s2: ReactNode = ui.waiting;
  if (reached(2) && result) {
    s2 = result.kind === "ok" ? <span className="text-varzea-300">{result.tenant.name}</span> : <span className="text-alerta-300">{ui.notFound}</span>;
  }
  let s3: ReactNode = ui.waiting;
  if (reached(3) && result?.kind === "ok") {
    s3 = <span className="text-varzea-300">{fill(ui.ordersCount, { n: result.tenant.orders.length })}</span>;
  } else if (notFound && done) {
    s3 = ui.notOpened;
  }
  const statuses: [ReactNode, ReactNode, ReactNode] = [
    reached(1) && result ? fill(ui.slugIs, { slug: result.slug }) : ui.waiting,
    s2,
    s3,
  ];

  return (
    <div>
      <p id={id} className="text-sm text-papel-400">
        {ui.stepsLabel}
      </p>
      <div className="relative mt-1.5">
        <ol aria-labelledby={id} className="grid gap-3 sm:grid-cols-3">
          {ui.steps.map((title, i) => {
            const lit = reached(i + 1);
            return (
              <li
                key={title}
                className={cx(
                  "flex h-24 min-w-0 flex-col justify-between rounded-control border bg-rio-900 px-3 py-2.5",
                  "transition-colors duration-(--duration-ui) ease-standard",
                  lit ? "border-controle-500" : "border-linha-700",
                )}
              >
                <span className="flex min-w-0 items-baseline gap-2 text-sm text-papel-300">
                  <span aria-hidden="true" className="tabular-nums text-papel-400">
                    {i + 1}
                  </span>
                  <span className="truncate">{title}</span>
                </span>
                <span className={cx("truncate font-mono text-sm", lit ? "text-papel-50" : "text-papel-400")}>{values[i]}</span>
                <span className="truncate text-sm text-papel-400">{statuses[i]}</span>
              </li>
            );
          })}
        </ol>
        {/* O request: moldura que anda de passo em passo (transform). Decorativa. */}
        <span
          aria-hidden="true"
          style={{ "--p": marker } as CSSProperties}
          className={cx(
            "pointer-events-none absolute top-0 left-0 h-24 w-full rounded-control border-2",
            "sm:w-[calc((100%-1.5rem)/3)]",
            "translate-y-[calc(var(--p)*(100%+0.75rem))] sm:translate-x-[calc(var(--p)*(100%+0.75rem))] sm:translate-y-0",
            "transition-[translate,opacity,border-color] duration-(--duration-reveal) ease-out-expo",
            phase === 0 ? "opacity-0" : "opacity-100",
            notFound && done ? "border-alerta-300" : "border-brand",
          )}
        />
      </div>
    </div>
  );
}

function Result({ ui, result, done, boxRef }: { ui: EstocaUi; result: RouteResult | null; done: boolean; boxRef?: Ref<HTMLDivElement> }) {
  const ok = done && result?.kind === "ok" ? result : null;

  let body: ReactNode;
  if (ok) {
    body = (
      <table className="w-full table-fixed text-left text-sm">
        <thead className="text-papel-400">
          <tr className="h-9 border-b border-linha-700">
            <th scope="col" className="w-[5.5rem] px-2 font-normal sm:w-[6.5rem] sm:px-3">
              {ui.cols[0]}
            </th>
            <th scope="col" className="px-2 font-normal sm:px-3">
              {ui.cols[1]}
            </th>
            <th scope="col" className="w-[6.5rem] px-2 font-normal sm:w-[9.5rem] sm:px-3">
              {ui.cols[2]}
            </th>
            <th scope="col" className="w-[7rem] px-3 font-normal max-sm:hidden">
              {ui.cols[3]}
            </th>
          </tr>
        </thead>
        <tbody>
          {ok.tenant.orders.map((o) => (
            <tr key={o.id} className="h-11 border-b border-linha-700 last:border-b-0">
              <td className="truncate px-2 font-mono text-xs text-papel-50 sm:px-3">{o.id}</td>
              <td title={o.to} className="truncate px-2 text-papel-300 sm:px-3">{o.to}</td>
              <td className={cx("truncate px-2 sm:px-3", o.status === "delivered" ? "text-varzea-300" : "text-papel-300")}>{ui.status[o.status]}</td>
              <td className="truncate px-3 text-papel-400 tabular-nums max-sm:hidden">{o.updated}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  } else if (done && result?.kind === "not_found") {
    body = (
      <div className="flex h-full flex-col items-start justify-center gap-1 px-4">
        <p className="font-mono text-2xl text-alerta-300">404</p>
        <p className="text-base text-papel-50">
          {ui.notFound}: <span className="font-mono text-sm">{hostOf(result.slug)}</span>
        </p>
        <p className="text-sm text-papel-300">{ui.notFoundBody}</p>
      </div>
    );
  } else {
    body = (
      <p className="flex h-full items-center px-4 text-sm text-papel-400">{result ? ui.routing : ui.emptyResult}</p>
    );
  }

  return (
    <div className="min-w-0">
      <p className="flex min-w-0 items-baseline justify-between gap-3 text-sm text-papel-400">
        <span className="truncate">{ui.resultLabel}</span>
        <span className="shrink-0 font-mono text-papel-300">{ok ? ok.db : ""}</span>
      </p>
      {/* Altura fixa = cabeçalho (h-9) + 4 linhas (h-11): nenhum estado muda a altura. */}
      <div ref={boxRef} className="mt-1.5 h-53 scroll-mb-4 overflow-hidden rounded-control border border-linha-700 bg-rio-950">{body}</div>
    </div>
  );
}
