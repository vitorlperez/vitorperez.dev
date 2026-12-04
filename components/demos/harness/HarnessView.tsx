import type { CSSProperties, KeyboardEvent, Ref } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { DemoFrame } from "@/components/demo-kit/DemoFrame";
import { ResetButton } from "@/components/demo-kit/ResetButton";
import { buttonClasses } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { REPO_URL } from "@/content/demos/harness/events";
import type { HarnessCopy, HarnessEvent, LaneId, Verdict } from "@/content/demos/harness/types";
import { eventKey, fill, headCommit, LANES, laneEvents, pips, rowLines, summarize, trailRem } from "./engine";

/*
 * Markup da janela "Bastidores", sem hooks: o servidor usa para a réplica (HarnessReplica, estado
 * padrão, sem handlers) e o cliente para a demo (HarnessApp). Mesmo markup → mesma altura.
 *
 * Altura constante: cada linha da trilha tem altura fixa pelo tipo (texto em leading-5 = 1,25rem,
 * py-1.5 = 0,75rem; o fio é sombra interna, sem ocupar espaço) e a lista reserva o pior caso entre
 * as esteiras, calculado pelo motor. Nenhum texto quebra: assunto em `truncate` dentro de <div>,
 * motivo em `line-clamp-2` com 2 linhas sempre reservadas.
 */

const LINE_REM = 1.25;
const PAD_REM = 0.75;
const ROW_H: Record<1 | 2 | 4, string> = { 1: "h-8", 2: "h-13", 4: "h-23" };

const ease = "ease-[var(--ease-out-soft,cubic-bezier(0.22,1,0.36,1))]";

const PIP: Record<Verdict, { color: string; d?: string }> = {
  aprovado: { color: "text-varzea-300", d: "M2.5 6.5 5 9l4.5-6" },
  "aprovado-ressalvas": { color: "text-varzea-300", d: "M2.5 6.5 5 9l4.5-6" },
  reprovado: { color: "text-alerta-300", d: "M3 3l6 6M9 3 3 9" },
  achados: { color: "text-papel-400" },
};

/** Pip de veredito: ícone (forma ≠ só cor) + texto sr-only. `draw` desenha o traço ao aparecer. */
function Pip({ verdict, label, draw }: { verdict: Verdict; label: string; draw?: boolean }) {
  const p = PIP[verdict];
  return (
    <span className={cx("inline-flex shrink-0", p.color)}>
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        {p.d ? (
          <path
            d={p.d}
            pathLength={1}
            className={cx(
              "[stroke-dasharray:1]",
              draw && `transition-[stroke-dashoffset] duration-(--duration-ui) ${ease} starting:[stroke-dashoffset:1]`,
            )}
          />
        ) : (
          <circle cx="6" cy="6" r="3" fill="currentColor" stroke="none" />
        )}
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export type RowState = "idle" | "past" | "current" | "future";

const ROW_STATE: Record<RowState, string> = {
  idle: "text-papel-50",
  past: "text-papel-300",
  current: "bg-marca-900 text-papel-50",
  future: "text-papel-400",
};

function Hash({ hash }: { hash: string }) {
  const cls = "shrink-0 font-mono text-xs/5 text-papel-300";
  return REPO_URL ? (
    <a href={`${REPO_URL}/commit/${hash}`} className={cx(cls, "underline decoration-linha-700 underline-offset-2 hover:text-papel-50")}>
      {hash}
    </a>
  ) : (
    <code className={cls}>{hash}</code>
  );
}

function Row({ e, copy, state, index, animate }: { e: HarnessEvent; copy: HarnessCopy; state: RowState; index: number; animate: boolean }) {
  const { ui } = copy;
  const lines = rowLines(e, copy.reasons);
  const enter = animate
    ? `transition-[opacity,translate] duration-(--duration-ui) ${ease} starting:translate-y-1.5 starting:opacity-0 motion-safe:[transition-delay:var(--d)]`
    : undefined;
  const reason = e.kind === "review" ? copy.reasons[e.source] : undefined;
  return (
    <li
      aria-current={state === "current" ? "step" : undefined}
      className={cx(
        "rounded-control px-2 py-1.5 shadow-[inset_0_-1px_0_var(--color-linha-700)] transition-colors duration-(--duration-micro)",
        ROW_H[lines],
        ROW_STATE[state],
      )}
    >
      <div className={cx("grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-3 text-sm/5", enter)} style={{ "--d": `${index * 40}ms` } as CSSProperties}>
        {e.kind === "commit" ? (
          <>
            <span className="font-mono text-xs/5 text-papel-300">{e.type}</span>
            <div className="flex min-w-0 items-baseline gap-2">
              <Hash hash={e.hash} />
              <div className="truncate" title={copy.commitSubjects[e.hash]}>
                {copy.commitSubjects[e.hash]}
              </div>
            </div>
          </>
        ) : (
          <>
            <span className="truncate text-xs/5 text-papel-300">
              {ui.review[e.review]} {fill(ui.round, { round: e.round })}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 whitespace-nowrap text-xs/5 font-semibold tracking-wide">
                <Pip verdict={e.verdict} label="" draw={animate} />
                <span className="truncate">{ui.verdict[e.verdict]}</span>
              </div>
              {reason ? (
                <>
                  <p aria-hidden="true" title={reason} className="line-clamp-2 text-papel-300">
                    {reason}
                  </p>
                  <span className="sr-only">{reason}</span>
                </>
              ) : null}
              {/* Na linha em destaque (marca-900) a fonte sobe para papel-300: 6,35:1 (papel-400 daria 4,00:1). */}
              <div className={cx("truncate font-mono text-xs/5", state === "current" ? "text-papel-300" : "text-papel-400")}>
                <span className="sr-only">{ui.sourceLabel}: </span>
                {e.source}
              </div>
            </div>
          </>
        )}
      </div>
    </li>
  );
}

export type HarnessViewProps = {
  copy: HarnessCopy;
  title: string;
  lane: LaneId;
  /** Índice do evento destacado no replay (-1: nenhum). */
  active: number;
  playing: boolean;
  /** Linhas e pips entram com @starting-style (só depois da 1ª troca, nunca ao montar). */
  animate: boolean;
  announce: string;
  /** Sem handlers = réplica estática do servidor (abas como texto, botões desativados). */
  handlers?: {
    select: (lane: LaneId) => void;
    tabKey: (e: KeyboardEvent<HTMLButtonElement>) => void;
    play: () => void;
    reset: () => void;
    tabRef: (lane: LaneId) => Ref<HTMLButtonElement>;
  };
  vertical?: boolean;
  idBase: string;
  rootRef?: Ref<HTMLDivElement>;
};

export function HarnessView({ copy, title, lane, active, playing, animate, announce, handlers, vertical = true, idBase, rootRef }: HarnessViewProps) {
  const { ui } = copy;
  const events = laneEvents(lane);
  const sum = summarize();
  const laneIndex = LANES.indexOf(lane);
  const laneName = (l: LaneId) => `${l.toUpperCase()} ${copy.lanes[l]}`;
  const tabId = (l: LaneId) => `${idBase}-tab-${l}`;
  const panelId = `${idBase}-panel`;

  // A4: com handlers, reutiliza o ResetButton do demo-kit (giro -360°, sem giro com reduced-motion).
  // Sem handlers (SSR/estático) mantém o botão desabilitado de antes.
  const resetBtn = handlers ? (
    <ResetButton label={ui.reset} onReset={handlers.reset} />
  ) : (
    <button type="button" disabled className={buttonClasses("ghost", "sm")}>
      <RotateCcw aria-hidden="true" className="size-4" strokeWidth={1.75} />
      {ui.reset}
    </button>
  );

  return (
    <DemoFrame
      title={title}
      actions={
        <>
          <span className="px-2 text-xs text-papel-400">
            {ui.realRecord} <code className="font-mono text-papel-300">{headCommit()}</code>
          </span>
          {resetBtn}
        </>
      }
    >
      <div ref={rootRef} className="@container/demo">
        <div className="grid gap-5 @2xl/demo:grid-cols-[15rem_minmax(0,1fr)] @2xl/demo:gap-6">
          <div className="min-w-0">
            <p id={`${idBase}-lanes`} className="mb-2 text-xs/5 text-papel-400">
              {ui.lanesLabel}
            </p>
            <div
              role={handlers ? "tablist" : "list"}
              aria-labelledby={`${idBase}-lanes`}
              aria-orientation={handlers ? (vertical ? "vertical" : "horizontal") : undefined}
              className="relative grid grid-cols-2 gap-2 @2xl/demo:grid-cols-1 @2xl/demo:gap-0"
            >
              {/* Indicador da aba (desktop): barra ocre de 2px que desliza por transform. */}
              <span
                aria-hidden="true"
                style={{ transform: `translateY(${laneIndex * 100}%)` }}
                className={`pointer-events-none absolute top-0 left-0 hidden h-11 w-0.5 bg-barro-400 transition-transform duration-(--duration-ui) ${ease} @2xl/demo:block`}
              />
              {LANES.map((l) => {
                const on = l === lane;
                const cls = cx(
                  "grid h-14 min-w-0 grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-x-2 rounded-control border px-3 text-left text-sm",
                  "@2xl/demo:flex @2xl/demo:h-11 @2xl/demo:rounded-none @2xl/demo:border-transparent",
                  on ? "border-barro-400 bg-rio-900 text-papel-50" : "border-linha-700 text-papel-300",
                );
                const body = (
                  <>
                    <span className="shrink-0 font-medium tabular-nums">{l.toUpperCase()}</span>
                    <span className="min-w-0 truncate @2xl/demo:flex-1">{copy.lanes[l]}</span>
                    <span className="col-start-2 flex shrink-0 gap-1">
                      {pips(l).map((v, i) => (
                        <Pip key={i} verdict={v} label={ui.verdict[v]} />
                      ))}
                    </span>
                  </>
                );
                return handlers ? (
                  <button
                    key={l}
                    ref={handlers.tabRef(l)}
                    type="button"
                    role="tab"
                    id={tabId(l)}
                    aria-selected={on}
                    aria-controls={panelId}
                    tabIndex={on ? 0 : -1}
                    title={laneName(l)}
                    onClick={() => handlers.select(l)}
                    onKeyDown={handlers.tabKey}
                    className={cx(cls, "cursor-pointer transition-colors duration-(--duration-micro) hover:bg-rio-900 hover:text-papel-50")}
                  >
                    {body}
                  </button>
                ) : (
                  <div key={l} role="listitem" aria-current={on ? "true" : undefined} title={laneName(l)} className={cls}>
                    {body}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              aria-pressed={playing}
              onClick={handlers?.play}
              disabled={!handlers}
              className={buttonClasses("secondary", "sm", "mt-4 min-w-32")}
            >
              {playing ? (
                <Square aria-hidden="true" className="size-4" strokeWidth={1.75} />
              ) : (
                <Play aria-hidden="true" className="size-4" strokeWidth={1.75} />
              )}
              {playing ? ui.stop : ui.play}
            </button>
          </div>

          <div
            role={handlers ? "tabpanel" : undefined}
            // APG: a trilha não tem controle focável, então o painel entra na ordem do Tab.
            tabIndex={handlers ? 0 : undefined}
            id={panelId}
            aria-labelledby={handlers ? tabId(lane) : undefined}
            className="min-w-0"
          >
            <p className="mb-2 truncate text-xs/5 text-papel-400">{fill(ui.trailLabel, { lane: laneName(lane) })}</p>
            <ol key={lane} style={{ height: `${trailRem(copy.reasons, LINE_REM, PAD_REM)}rem` }}>
              {events.map((e, i) => (
                <Row
                  key={eventKey(e)}
                  e={e}
                  copy={copy}
                  index={i}
                  animate={animate}
                  state={active < 0 ? "idle" : i < active ? "past" : i === active ? "current" : "future"}
                />
              ))}
            </ol>
          </div>
        </div>

        <p className="mt-5 border-t border-linha-700 pt-3 text-sm text-pretty text-papel-300 tabular-nums">{fill(ui.summary, { ...sum })}</p>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </DemoFrame>
  );
}
