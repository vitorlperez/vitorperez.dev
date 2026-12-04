"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";

export type LazyDemoTrigger = "viewport" | "click";

export type LazyDemoProps = {
  /**
   * A demo real, criada com `next/dynamic(() => import("./App"), { ssr: false })` no módulo
   * que usa o LazyDemo. Só é renderizada (e portanto baixada) depois do gatilho.
   */
  children: ReactNode;
  /** Conteúdo estático mostrado antes de carregar (SVG/print/texto). Também é o que vai no HTML exportado. */
  fallback: ReactNode;
  /** "viewport": monta ao entrar na viewport (Arquivio). "click": só no botão (demos do ledger). */
  trigger?: LazyDemoTrigger;
  /** Margem do IntersectionObserver no modo viewport. §6: 200px. */
  rootMargin?: string;
  /** Texto do botão — getUiStrings(lang).openDemo. Também usado como alternativa no modo viewport. */
  openLabel: string;
  className?: string;
};

/**
 * Carregamento preguiçoso das demos (§6, _vercel.md). Antes do gatilho mostra `fallback` + botão;
 * depois, renderiza `children`. Sem IntersectionObserver, cai para o botão.
 */
export function LazyDemo({ children, fallback, trigger = "click", rootMargin = "200px", openLabel, className }: LazyDemoProps) {
  const [active, setActive] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (trigger !== "viewport" || active) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [trigger, rootMargin, active]);

  return (
    <div ref={ref} className={className}>
      {active ? (
        children
      ) : (
        <div className="flex flex-col items-start gap-4">
          {fallback}
          <button type="button" onClick={() => setActive(true)} className={buttonClasses("secondary", "md")}>
            {openLabel}
          </button>
        </div>
      )}
    </div>
  );
}
