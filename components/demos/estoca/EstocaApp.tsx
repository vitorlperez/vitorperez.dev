"use client";

import { useEffect, useRef, useState } from "react";
import type { EstocaUi, Tenant } from "@/content/demos/estoca/types";
import { DURATION } from "@/components/motion/transitions";
import { fill, finalPhase, parseSlug, route, type Phase } from "./engine";
import { EstocaView, INITIAL_STATE, type ViewState } from "./EstocaView";

/** Tempo de cada passo do request: um pouco mais que o `reveal` do marcador. */
const STEP_MS = Math.round(DURATION.reveal * 1000) + 60;

export type EstocaAppProps = {
  ui: EstocaUi;
  tenants: readonly Tenant[];
  resetLabel: string;
  fictionalLabel: string;
};

/** Demo interativa: estado + timers. O markup é o EstocaView (o mesmo da réplica estática). */
export default function EstocaApp({ ui, tenants, resetLabel, fictionalLabel }: EstocaAppProps) {
  const [state, setState] = useState<ViewState>(INITIAL_STATE);
  const timers = useRef<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearTimers = () => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  function send(raw: string) {
    const parsed = parseSlug(raw);
    clearTimers();
    if (!parsed.ok) {
      setState((s) => ({ ...s, input: raw, error: parsed.error, result: null, phase: 0 }));
      inputRef.current?.focus();
      return;
    }
    const result = route(parsed.slug, tenants);
    const last = finalPhase(result);
    // Reduced motion: o request chega direto ao fim, sem passos temporizados.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setState({ input: parsed.slug, error: null, result, phase: reduce ? last : 1 });
    if (reduce) return;
    for (let p = 2; p <= last; p++) {
      timers.current.push(window.setTimeout(() => setState((s) => ({ ...s, phase: p as Phase })), (p - 1) * STEP_MS));
    }
  }

  function reset() {
    clearTimers();
    setState(INITIAL_STATE);
  }

  const { result, phase } = state;
  let announce = "";
  if (result && phase === finalPhase(result)) {
    announce =
      result.kind === "ok"
        ? fill(ui.announceOk, { slug: result.slug, db: result.db, n: result.tenant.orders.length })
        : fill(ui.announceNotFound, { slug: result.slug });
  }

  return (
    <EstocaView
      ui={ui}
      slugs={tenants.map((t) => t.slug)}
      resetLabel={resetLabel}
      fictionalLabel={fictionalLabel}
      state={state}
      onInput={(input) => setState((s) => ({ ...s, input, error: null }))}
      onSend={send}
      onReset={reset}
      inputRef={inputRef}
      announce={announce}
    />
  );
}
