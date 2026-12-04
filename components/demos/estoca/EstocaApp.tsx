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

/** Demo interativa: estado + timers. O markup é o EstocaView. */
export default function EstocaApp({ ui, tenants, resetLabel, fictionalLabel }: EstocaAppProps) {
  const [state, setState] = useState<ViewState>(INITIAL_STATE);
  const timers = useRef<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  function send(raw: string) {
    const parsed = parseSlug(raw);
    if (!parsed.ok) {
      // Nenhum request sai: o resultado anterior fica na tela, só o erro aparece ao lado do campo.
      setState((s) => ({ ...s, input: raw, error: parsed.error }));
      inputRef.current?.focus();
      return;
    }
    clearTimers(); // um request novo substitui o que estava viajando
    const result = route(parsed.slug, tenants);
    const last = finalPhase(result);
    // Reduced motion: o request chega direto ao fim, sem passos temporizados.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setState({ input: parsed.slug, error: null, result, phase: reduce ? last : 1, marker: reduce ? last - 1 : 0 });
    if (reduce) return;
    for (let p = 2; p <= last; p++) {
      timers.current.push(window.setTimeout(() => setState((s) => ({ ...s, phase: p as Phase, marker: p - 1 })), (p - 1) * STEP_MS));
    }
  }

  function reset() {
    clearTimers();
    // A moldura some onde está (não volta deslizando ao passo 1).
    setState((s) => ({ ...INITIAL_STATE, marker: s.marker }));
  }

  const { result, phase } = state;
  const arrived = result !== null && phase === finalPhase(result);

  // No mobile o resultado fica ~500px abaixo dos atalhos: quando o request chega, rola só o
  // necessário para a tabela/404 aparecer inteira (no desktop ela já está visível: nada acontece).
  useEffect(() => {
    if (!arrived) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [arrived, result]);

  let announce = "";
  if (arrived) {
    announce =
      result.kind === "ok"
        ? fill(ui.announceOk, { slug: result.slug, db: result.db, n: result.tenant.orders.length })
        : fill(ui.announceNotFound, { slug: result.slug });
  }

  return (
    <div className="flex flex-col items-start gap-4">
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
        resultRef={resultRef}
        announce={announce}
      />
      <p className="max-w-[68ch] text-sm text-pretty text-papel-300">{ui.caption}</p>
    </div>
  );
}
