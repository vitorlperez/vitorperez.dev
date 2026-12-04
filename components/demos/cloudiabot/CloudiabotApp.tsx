"use client";

import { useEffect, useRef, useState } from "react";
import type { CloudiabotCopy } from "@/content/demos/cloudiabot/types";
import { fill, isDone, options, reply, start, type Conv, type Msg, type NodeId, type WebhookEvent } from "./engine";
import { CloudiabotView } from "./CloudiabotView";

/** "Digitando" antes de cada mensagem do bot; no reduced-motion, texto estático por 400ms (direcao-motion). */
const TYPING_MS = 750;
const TYPING_RM_MS = 400;

type State = {
  conv: Conv;
  /** Quantas mensagens de conv.messages já estão na tela (o resto o bot ainda "digita"). */
  shown: number;
  /** Índice da última mensagem da pessoa (-1 = nenhuma). */
  userIdx: number;
  /** Nó e evento antes da resposta: valem até a 1ª mensagem do bot chegar. */
  prevNode: NodeId;
  userEvent: WebhookEvent | null;
};

function initial(copy: CloudiabotCopy): State {
  const conv = start(copy.script);
  return { conv, shown: conv.messages.length, userIdx: -1, prevNode: conv.node, userEvent: null };
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function speak(m: Msg) {
  return m.card ? `${m.text} ${m.card.map(([k, v]) => `${k}: ${v}`).join(". ")}.` : m.text;
}

export type CloudiabotAppProps = { copy: CloudiabotCopy; fictionalLabel: string };

/** Demo interativa: estado + timers. O markup é o CloudiabotView; a legenda fica logo abaixo. */
export default function CloudiabotApp({ copy, fictionalLabel }: CloudiabotAppProps) {
  const { ui, script } = copy;
  const [s, setS] = useState<State>(() => initial(copy));
  const [reduce, setReduce] = useState(false);
  /** Quantas vezes a conversa foi reiniciada (o reinício também é anunciado). */
  const [resets, setResets] = useState(0);
  const timers = useRef<number[]>([]);
  const logRef = useRef<HTMLDivElement>(null);
  const repliesRef = useRef<HTMLDivElement>(null);
  /** Depois de responder/reiniciar, o foco volta à 1ª resposta rápida quando ela aparecer. */
  const wantFocus = useRef(false);

  const clearTimers = () => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const { conv, shown, userIdx } = s;
  const typing = shown < conv.messages.length;
  const landed = shown > userIdx + 1;
  const done = isDone(conv);

  function choose(id: string) {
    const r = reply(conv, id, script);
    if (!r) return;
    clearTimers();
    const rm = reducedMotion();
    setReduce(rm);
    const idx = conv.messages.length;
    setS({ conv: r.next, shown: idx + 1, userIdx: idx, prevNode: conv.node, userEvent: r.userEvent });
    // O botão clicado vai sumir: o grupo guarda o foco enquanto o bot digita.
    wantFocus.current = true;
    repliesRef.current?.focus({ preventScroll: true });
    if (rm) {
      timers.current.push(window.setTimeout(() => setS((p) => ({ ...p, shown: p.conv.messages.length })), TYPING_RM_MS));
      return;
    }
    for (let k = 1; k <= r.botCount; k++) {
      timers.current.push(window.setTimeout(() => setS((p) => ({ ...p, shown: idx + 1 + k })), k * TYPING_MS));
    }
  }

  function reset() {
    clearTimers();
    wantFocus.current = true;
    setS(initial(copy));
    setResets((n) => n + 1);
    logRef.current?.scrollTo({ top: 0 });
  }

  // Nova mensagem ou "digitando": a conversa rola até o fim dentro da própria caixa (a página não se move).
  useEffect(() => {
    const log = logRef.current;
    if (!log || userIdx < 0) return;
    log.scrollTo({ top: log.scrollHeight, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [shown, typing, userIdx]);

  // Respostas novas na tela: foco na primeira (ou em "Reiniciar conversa" no fim). Só se o foco
  // ainda estiver onde o deixamos (grupo de respostas, ou perdido no body): quem foi com Tab para
  // a conversa ou para o JSON enquanto o bot digitava não perde o lugar.
  useEffect(() => {
    if (typing || !wantFocus.current) return;
    wantFocus.current = false;
    const group = repliesRef.current;
    const active = document.activeElement;
    if (active && active !== document.body && active !== group && !group?.contains(active)) return;
    group?.querySelector<HTMLButtonElement>("[data-reply]")?.focus({ preventScroll: true });
  }, [s, typing]);

  const replies = options(conv, script);
  let announce = "";
  if (!typing && (userIdx >= 0 || resets > 0)) {
    // Depois de reiniciar, anuncia de novo a pergunta inicial com as opções.
    const text = conv.messages.slice(userIdx + 1).map(speak).join(" ");
    announce = done ? fill(ui.announceDone, { text }) : fill(ui.announce, { text, options: replies.map((r) => r.label).join(", ") });
    // Reinícios seguidos geram o mesmo texto: alterna um espaço fixo no fim para a região falar de novo.
    if (userIdx < 0 && resets % 2 === 0) announce += "\u00a0";
  }

  return (
    <div className="flex flex-col items-start gap-4">
      <CloudiabotView
        ui={ui}
        resetLabel={ui.restart}
        fictionalLabel={fictionalLabel}
        messages={conv.messages.slice(0, shown)}
        typing={typing}
        reduce={reduce}
        replies={replies}
        done={done}
        node={landed ? conv.node : s.prevNode}
        event={landed ? conv.event : s.userEvent}
        announce={announce}
        onReply={choose}
        onReset={reset}
        logRef={logRef}
        repliesRef={repliesRef}
      />
      <p className="max-w-[68ch] text-sm text-pretty text-papel-300">{ui.caption}</p>
    </div>
  );
}
