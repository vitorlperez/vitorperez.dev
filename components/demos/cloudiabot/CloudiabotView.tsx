import { useId, type CSSProperties, type Ref } from "react";
import { DemoFrame } from "@/components/demo-kit/DemoFrame";
import { ResetButton } from "@/components/demo-kit/ResetButton";
import { buttonClasses } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import type { CloudiabotUi } from "@/content/demos/cloudiabot/types";
import { eventLines, NODES, type Msg, type NodeId, type ReplyOption, type WebhookEvent } from "./engine";

/**
 * Markup da demo Cloudiabot (só no chunk lazy, nunca no First Load).
 * Altura estável: a conversa rola dentro de uma caixa de altura fixa (h-80 em coluna única; com 2
 * colunas ela preenche a altura da coluna direita, que é fixa), as respostas rápidas têm altura
 * reservada (2 linhas em coluna estreita, 1 a partir de 26rem), o mapa tem 5 nós h-10 e o JSON tem
 * 8 linhas (h-45 = 8×20 + py-2 + borda). Nenhuma etapa muda a altura da janela.
 * Containers nomeados: /demo (janela inteira: 2 colunas) e /chat (respostas rápidas).
 * Movimento só em CSS (sem Framer): balões entram com @starting-style; o reduced-motion global
 * do globals.css zera as transições.
 */

export type ViewProps = {
  ui: CloudiabotUi;
  resetLabel: string;
  fictionalLabel: string;
  messages: readonly Msg[];
  typing: boolean;
  reduce: boolean;
  replies: readonly ReplyOption[];
  done: boolean;
  node: NodeId;
  event: WebhookEvent | null;
  announce: string;
  onReply: (id: string) => void;
  onReset: () => void;
  logRef: Ref<HTMLDivElement>;
  repliesRef: Ref<HTMLDivElement>;
};

/*
 * Entrada dos balões. Base + um dos dois finais, nunca os dois: o cx não deduplica e a regra
 * gerada depois no CSS venceria (era isso que matava o pop na r1).
 */
const enterBase = "transition-[opacity,translate,scale] starting:translate-y-2 starting:opacity-0";
const enter = `${enterBase} duration-(--duration-ui) ease-out-expo starting:scale-[.98]`;
/** [GNK] pop do horário: nasce em .9 e passa de 1 antes de assentar (mola; token --ease-spring da E12 quando existir). */
const pop = `${enterBase} duration-(--duration-reveal) ease-[var(--ease-spring,cubic-bezier(0.34,1.56,0.64,1))] starting:scale-90`;

const bubble = "max-w-[85%] rounded-window border px-3 py-2 text-sm text-papel-50";

export function CloudiabotView({
  ui,
  resetLabel,
  fictionalLabel,
  messages,
  typing,
  reduce,
  replies,
  done,
  node,
  event,
  announce,
  onReply,
  onReset,
  logRef,
  repliesRef,
}: ViewProps) {
  const id = useId();
  const flowId = `${id}flow`;
  const hookId = `${id}hook`;
  const current = NODES.indexOf(node);

  return (
    <DemoFrame brand="cloudia" title={ui.title} fictionalLabel={fictionalLabel} actions={<ResetButton label={resetLabel} onReset={onReset} />}>
      <div className="@container/demo">
        <div className="grid gap-6 @2xl/demo:grid-cols-[minmax(0,1fr)_20rem]">
          {/* Mensageiro genérico (sem logo de app); bolha do bot em brand-wash (direcao-v2 §1.3) */}
          <div className="@container/chat flex min-w-0 flex-col overflow-hidden rounded-window border border-linha-700 bg-rio-950">
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-linha-700 px-3">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-wash text-sm font-medium text-brand"
              >
                {ui.clinicMark}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-papel-50">{ui.clinicName}</p>
                <p className="truncate text-xs text-papel-400">{ui.clinicRole}</p>
              </div>
            </div>

            <div
              ref={logRef}
              tabIndex={0}
              role="region"
              aria-label={ui.chatLabel}
              // 2 colunas: h-0 + grow não conta na altura da linha do grid; a caixa estica até a coluna direita.
              className="h-80 overflow-y-auto overscroll-contain px-3 py-4 @2xl/demo:h-0 @2xl/demo:grow"
            >
              <ol className="flex flex-col gap-2">
                {messages.map((m) => (
                  <Bubble key={m.id} m={m} label={ui.bookedCard} />
                ))}
                {typing ? (
                  <li aria-hidden="true" className={cx(bubble, "self-start rounded-bl-control border-brand-line bg-brand-wash")}>
                    {reduce ? (
                      // papel-300: papel-400 sobre brand-wash dá 4,37:1 (abaixo de AA); papel-300 = 6,94:1.
                      <span className="text-papel-300">{ui.typingStatic}</span>
                    ) : (
                      <span className="flex h-[1lh] items-center gap-1">
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            style={{ animationDuration: "1.2s", animationDelay: `${i * 0.2}s` } as CSSProperties}
                            className="size-1.5 animate-pulse rounded-full bg-brand"
                          />
                        ))}
                      </span>
                    )}
                  </li>
                ) : null}
              </ol>
            </div>

            {/* Respostas rápidas: altura reservada. Recebe o foco enquanto o bot digita. */}
            <div
              ref={repliesRef}
              role="group"
              aria-label={ui.repliesLabel}
              aria-busy={typing || undefined}
              tabIndex={-1}
              // O :focus-visible global não tem layer e venceria outline-none; o grupo só guarda o foco.
              style={{ outline: "none" }}
              className="shrink-0 border-t border-linha-700 px-3 py-2"
            >
              <div className="flex h-24 flex-wrap content-start gap-2 @min-[26rem]/chat:h-11">
                {typing
                  ? null
                  : done
                    ? (
                        <button type="button" data-reply onClick={onReset} className={buttonClasses("secondary", "sm")}>
                          {ui.restart}
                        </button>
                      )
                    : replies.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          data-reply
                          onClick={() => onReply(r.id)}
                          className={cx(buttonClasses("secondary", "sm"), "rounded-full", enter)}
                        >
                          {r.label}
                        </button>
                      ))}
              </div>
            </div>
          </div>

          {/* Mapa do fluxo + último evento do webhook */}
          <div className="flex min-w-0 flex-col gap-5">
            <div>
              <p id={flowId} className="text-sm text-papel-400">
                {ui.flowLabel}
              </p>
              <ol aria-labelledby={flowId} className="mt-1.5 flex flex-col gap-1.5">
                {NODES.map((key, i) => {
                  const state = i < current ? "past" : i === current ? "now" : "next";
                  return (
                    <li
                      key={key}
                      aria-current={state === "now" ? "step" : undefined}
                      className={cx(
                        "flex h-10 min-w-0 items-center gap-3 rounded-control border px-3 text-sm",
                        "transition-colors duration-(--duration-ui) ease-standard",
                        state === "now" && "border-brand bg-brand-wash text-papel-50",
                        state === "past" && "border-linha-700 text-papel-300",
                        state === "next" && "border-linha-700 text-papel-400",
                      )}
                    >
                      {/* Cheio = concluído/atual, vazado = ainda não (forma, não só cor). */}
                      <span
                        aria-hidden="true"
                        className={cx(
                          "size-2.5 shrink-0 rounded-full border transition-colors duration-(--duration-ui) ease-standard",
                          state === "now" && "border-brand bg-brand",
                          state === "past" && "border-varzea-300 bg-varzea-300",
                          state === "next" && "border-controle-500",
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate">{ui.nodes[i]}</span>
                      {/* Id do nó: é o valor de "node" no JSON abaixo. */}
                      {/* Atual: papel-300 (papel-400 sobre brand-wash dá 4,37:1, abaixo de AA). */}
                      <span className={cx("shrink-0 font-mono text-xs", state === "now" ? "text-papel-300" : "text-papel-400")}>{key}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <figure className="min-w-0">
              <figcaption id={hookId} className="text-sm text-papel-400">
                {ui.webhookLabel}
              </figcaption>
              <pre
                tabIndex={0}
                aria-label={ui.webhookRegion}
                aria-describedby={hookId}
                className="mt-1.5 h-45 overflow-auto rounded-control border border-linha-700 bg-rio-950 px-3 py-2 font-mono text-xs leading-5 text-papel-300"
              >
                {event ? (
                  <code>
                    {eventLines(event).map((line, i) => (
                      <span key={i} className={cx("block whitespace-pre", i === 1 && "text-papel-50")}>
                        {line}
                      </span>
                    ))}
                  </code>
                ) : (
                  <span className="flex h-full items-center font-sans text-sm whitespace-normal text-papel-400">{ui.webhookEmpty}</span>
                )}
              </pre>
            </figure>
          </div>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
    </DemoFrame>
  );
}

function Bubble({ m, label }: { m: Msg; label: string }) {
  if (m.from === "user") {
    return (
      <li className={cx(bubble, "origin-bottom-right self-end rounded-br-control border-controle-500 bg-rio-800", m.pop ? pop : enter)}>
        {m.text}
      </li>
    );
  }
  return (
    <li className={cx(bubble, "origin-bottom-left self-start rounded-bl-control border-brand-line bg-brand-wash", enter)}>
      {m.card ? (
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-varzea-300" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" strokeOpacity={0.4} />
              <path
                d="M7 12.5l3.5 3.5L17 9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="[stroke-dasharray:16] [stroke-dashoffset:0] transition-[stroke-dashoffset] delay-150 duration-(--duration-reveal) ease-out-expo starting:[stroke-dashoffset:16]"
              />
            </svg>
            <span>{m.text}</span>
          </p>
          <dl aria-label={label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 rounded-control border border-linha-700 bg-rio-900 px-3 py-2 text-xs">
            {m.card.map(([k, v], i) => (
              <div key={k} className="contents">
                <dt className="text-papel-400">{k}</dt>
                <dd className={cx("text-papel-50", i === m.card!.length - 1 && "font-mono")}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        m.text
      )}
    </li>
  );
}
