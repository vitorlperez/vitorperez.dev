"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings, type UiStrings } from "@/lib/i18n/ui";
import { DemoErrorBoundary } from "./DemoErrorBoundary";

export type LazyDemoTrigger = "viewport" | "click";

export type LazyDemoProps = {
  lang: Lang;
  /**
   * A demo real, criada com `next/dynamic(() => import("./App"), { ssr: false, loading: DemoLoading })`
   * no módulo que usa o LazyDemo. Só é renderizada (e portanto baixada) depois do gatilho.
   */
  children: ReactNode;
  /** Conteúdo estático mostrado antes de carregar (SVG/print/texto). Também é o que vai no HTML exportado. */
  fallback: ReactNode;
  /** "viewport": monta ao entrar na viewport (Arquivio). "click": só no botão (demos do ledger). */
  trigger?: LazyDemoTrigger;
  /** Margem do IntersectionObserver no modo viewport. §6: 200px. */
  rootMargin?: string;
  /** Rótulo do botão; padrão getUiStrings(lang).openDemo. */
  openLabel?: string;
  className?: string;
};

const UiContext = createContext<UiStrings | null>(null);

/**
 * Componente de `loading` para o next/dynamic das demos: `loading: () => <DemoLoading />`.
 * Lê o idioma do LazyDemo mais próximo (o `loading` do dynamic não recebe props).
 */
export function DemoLoading() {
  const ui = useContext(UiContext);
  return (
    <p role="status" className="text-sm text-papel-400">
      {ui?.loadingDemo}
    </p>
  );
}

/**
 * Carregamento preguiçoso das demos (§6, _vercel.md). Antes do gatilho mostra `fallback` + botão;
 * depois renderiza `children` dentro de um error boundary. Ativada por clique, o foco vai para o
 * contêiner da demo (o botão some). Sem IntersectionObserver, cai para o botão.
 */
export function LazyDemo({
  lang,
  children,
  fallback,
  trigger = "click",
  rootMargin = "200px",
  openLabel,
  className,
}: LazyDemoProps) {
  const ui = getUiStrings(lang);
  const [active, setActive] = useState(false);
  const focusOnActivate = useRef(false);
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

  useEffect(() => {
    // Só move o foco quando a ativação veio do botão; entrar na viewport não rouba o foco.
    if (active && focusOnActivate.current) {
      focusOnActivate.current = false;
      ref.current?.focus();
    }
  }, [active]);

  function activateFromButton() {
    focusOnActivate.current = true;
    setActive(true);
  }

  return (
    <UiContext.Provider value={ui}>
      <div ref={ref} tabIndex={active ? -1 : undefined} className={className}>
        {active ? (
          <DemoErrorBoundary message={ui.demoError}>{children}</DemoErrorBoundary>
        ) : (
          <div className="flex flex-col items-start gap-4">
            {fallback}
            <button type="button" onClick={activateFromButton} className={buttonClasses("secondary", "md")}>
              {openLabel ?? ui.openDemo}
            </button>
          </div>
        )}
      </div>
    </UiContext.Provider>
  );
}
