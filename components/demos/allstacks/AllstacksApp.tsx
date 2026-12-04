"use client";

import { useEffect, useRef, useState } from "react";
import { dataset, lexicon } from "@/content/demos/allstacks/data";
import type { AllstacksCopy, AllstacksUi } from "@/content/demos/allstacks/types";
import { answer } from "./engine";
import { AllstacksView, INITIAL_STATE, RUN_MS, type ViewState } from "./AllstacksView";

export type AllstacksAppProps = {
  ui: AllstacksUi;
  copy: AllstacksCopy;
  resetLabel: string;
  fictionalLabel: string;
};

/** Demo interativa: estado + timer. O markup é o AllstacksView; a legenda fica logo abaixo. */
export default function AllstacksApp({ ui, copy, resetLabel, fictionalLabel }: AllstacksAppProps) {
  const [state, setState] = useState<ViewState>(INITIAL_STATE);
  const timer = useRef<number | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function ask(question: string, fromInput: boolean) {
    window.clearTimeout(timer.current);
    const result = answer(question, dataset, lexicon, copy);
    if (!result) {
      setState((s) => ({ ...s, error: true }));
      inputRef.current?.focus();
      return;
    }
    // Fase 1 ("executando"): a leitura e a consulta aparecem antes do dado. Reduced motion e
    // respostas fora do repertório vão direto ao resultado.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const instant = reduce || result.kind === "help";
    // Pergunta digitada sai do campo (como num chat); a sugestão não mexe no que está escrito.
    setState((s) => ({ input: fromInput ? "" : s.input, error: false, answer: result, phase: instant ? 2 : 1 }));
    if (!instant) timer.current = window.setTimeout(() => setState((s) => ({ ...s, phase: 2 })), RUN_MS);
  }

  function reset() {
    window.clearTimeout(timer.current);
    setState(INITIAL_STATE);
  }

  const { answer: a, phase } = state;
  let announce = "";
  if (a && phase === 2) announce = a.kind === "help" ? `${a.sentence} ${ui.suggestions.join("; ")}` : a.sentence;

  return (
    <div className="flex flex-col items-start gap-4">
      <AllstacksView
        ui={ui}
        resetLabel={resetLabel}
        fictionalLabel={fictionalLabel}
        state={state}
        onInput={(input) => setState((s) => ({ ...s, input, error: false }))}
        onAsk={ask}
        onReset={reset}
        inputRef={inputRef}
        announce={announce}
      />
      <p className="max-w-[68ch] text-sm text-pretty text-papel-300">{ui.caption}</p>
    </div>
  );
}
