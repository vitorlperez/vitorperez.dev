"use client";

import { useEffect, useState } from "react";
import { buttonClasses } from "@/components/ui/Button";

/**
 * Pausar/Continuar e Repetir do diagrama tipo vídeo (direcao-v3-herdr.md §1.3). Ilha mínima: o
 * relógio é CSS (flow-film.css); aqui só se alternam atributos na <figure>. Antes do mount, com
 * reduced-motion ou sem data-motion (failsafe do runtime) renderiza null: o diagrama fica estático
 * e sem botões. A altura da linha já vem reservada pelo CSS (CLS 0). O Pausar troca rótulo e ícone
 * ("Pausar" ↔ "Continuar") e por isso NÃO usa aria-pressed (o leitor diria "Continuar, pressionado").
 */
export function FlowControls({ target, pause, resume, replay }: { target: string; pause: string; resume: string; replay: string }) {
  const [on, setOn] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    // Só liga se o movimento estiver ligado (o script do <head> já leu prefers-reduced-motion).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- só depois do mount (o servidor não sabe)
    if (root.dataset.motion === "on" && !matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(true);
    // Aba oculta: pausa à parte da pausa da pessoa (não troca o rótulo do botão).
    const onVis = () => document.getElementById(target)?.toggleAttribute("data-tab-hidden", document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [target]);

  if (!on) return null;
  const fig = () => document.getElementById(target);
  const cls = buttonClasses("ghost", "sm", "gap-2 min-w-11");

  return (
    <>
      <button
        type="button"
        className={cls}
        onClick={() => {
          fig()?.toggleAttribute("data-paused", !paused);
          setPaused(!paused);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
          <path d={paused ? "M4 2.5v11l9-5.5z" : "M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"} />
        </svg>
        {paused ? resume : pause}
      </button>
      <button
        type="button"
        className={cls}
        onClick={() => {
          const el = fig();
          if (!el) return;
          // Tirar e repor data-run reinicia a animação do relógio no t = 0 (passo 1).
          el.removeAttribute("data-run");
          void el.offsetWidth;
          el.setAttribute("data-run", "");
          el.removeAttribute("data-paused");
          setPaused(false);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth={1.75}>
          <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8" />
        </svg>
        {replay}
      </button>
    </>
  );
}
