// Adaptado de Document-AI/frontend/app/{answer-reveal-logic.ts, answer-reveal.tsx} @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Cópia direta: revela a resposta palavra a palavra só em pontos de corte seguros (markdown e "(fonte n)" inteiros).
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "./chat-ui";

const OPEN_SPAN_HOLD = 80;
const OPEN_PAREN_HOLD = 28;
const MS_PER_UNIT = 28;
const MIN_DURATION_MS = 700;
const MAX_DURATION_MS = 3600;

function openSpanLength(prefix: string, marker: string): number {
  const parts = prefix.split(marker);
  if (parts.length % 2 === 1) return 0;
  return prefix.length - prefix.lastIndexOf(marker);
}

function isSafeCut(text: string, cut: number): boolean {
  if (cut >= text.length) return true;
  const prefix = text.slice(0, cut);
  const openParen = prefix.lastIndexOf("(");
  if (openParen > prefix.lastIndexOf(")") && prefix.length - openParen < OPEN_PAREN_HOLD && !prefix.slice(openParen).includes("\n")) return false;
  for (const marker of ["**", "`"]) {
    const open = openSpanLength(prefix, marker);
    if (open > 0 && open < OPEN_SPAN_HOLD) return false;
  }
  return true;
}

/** Comprimentos de prefixo seguros, em ordem, terminando em text.length. */
export function revealPlan(text: string): number[] {
  const cuts: number[] = [];
  for (const match of text.matchAll(/\S+\s*/g)) {
    const cut = (match.index ?? 0) + match[0].length;
    if (isSafeCut(text, cut)) cuts.push(cut);
  }
  if (text.length > 0 && cuts[cuts.length - 1] !== text.length) cuts.push(text.length);
  return cuts;
}

/** ~28 ms por palavra, nunca menos de 0,7 s nem mais de 3,6 s. */
const revealDurationMs = (units: number) => Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, units * MS_PER_UNIT));

function revealedUnits(total: number, elapsedMs: number, durationMs: number): number {
  if (total <= 0) return 0;
  if (elapsedMs >= durationMs) return total;
  return Math.min(total, Math.max(1, Math.ceil((Math.max(0, elapsedMs) / durationMs) * total)));
}

/**
 * Mostra `text` aos poucos quando `animate` (resposta nova) e na hora quando não (estado inicial,
 * movimento reduzido). `onProgress` roda a cada crescimento, para o log acompanhar o texto.
 */
export function useAnswerReveal(text: string, animate: boolean, { onProgress, onDone }: { onProgress?: () => void; onDone?: () => void } = {}) {
  const plan = useMemo(() => revealPlan(text), [text]);
  const reduced = useReducedMotion();
  const instant = !animate || reduced;
  const [revealed, setUnits] = useState(0);
  const units = instant ? plan.length : revealed;
  const callbacks = useRef({ onProgress, onDone });
  useEffect(() => {
    callbacks.current = { onProgress, onDone };
  });
  useEffect(() => {
    if (instant || plan.length === 0) {
      callbacks.current.onDone?.();
      return;
    }
    const duration = revealDurationMs(plan.length);
    const start = performance.now();
    let frame = 0;
    let shown = 0;
    const tick = (now: number) => {
      const next = revealedUnits(plan.length, now - start, duration);
      if (next !== shown) {
        shown = next;
        setUnits(next);
      }
      if (next >= plan.length) {
        callbacks.current.onDone?.();
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [plan, instant]);
  useEffect(() => {
    if (units > 0) callbacks.current.onProgress?.();
  }, [units]);
  const done = units >= plan.length;
  return { text: done ? text : units <= 0 ? "" : text.slice(0, plan[units - 1]), done };
}
