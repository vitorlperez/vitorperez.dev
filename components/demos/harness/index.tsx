"use client";

import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { LazyDemo } from "@/components/demo-kit/LazyDemo";
import { buttonClasses } from "@/components/ui/Button";
import type { DemoProps } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { HarnessBoundary } from "./HarnessBoundary";

/*
 * First Load: este arquivo só leva os loaders e o boundary (o LazyDemo e as strings do kit já estão
 * no caminho). Registro, motor, janela e textos vêm num chunk por idioma, baixado quando a demo
 * chega a 200px da viewport (padrão Arquivio). Até lá, e durante o download, aparece a réplica do
 * servidor (`fallback`) com o mesmo markup e a mesma altura da demo.
 */
const loaders = {
  pt: () => import("./HarnessPt"),
  en: () => import("./HarnessEn"),
} as const;

export type HarnessDemoProps = DemoProps & {
  /** Título da janela (dict.workflow.behindTheScenes.demoTitle). */
  title: string;
  /** <HarnessReplica/> do servidor: sem JS, carregando e fundo do erro. */
  fallback: ReactNode;
  /** <HarnessCaption/>: visível em todos os estados. */
  caption: ReactNode;
};

/** Linha de status de altura fixa (carregando / erro + "Tentar de novo" / vazia): sem salto. */
function StatusRow({ children }: { children?: ReactNode }) {
  return <div className="flex min-h-11 flex-wrap items-center gap-3">{children}</div>;
}

function Island({ lang, title, fallback, caption }: HarnessDemoProps & { lang: Lang }) {
  const kit = getUiStrings(lang);
  const [attempt, setAttempt] = useState(0);
  // Cada tentativa cria um import() novo (no inicializador / no clique, nunca no render).
  const [App, setApp] = useState(() => lazy(loaders[lang]));

  // Foco no "Tentar de novo" quando ele monta: depois de uma tentativa, ou se o foco não estava em
  // lugar nenhum (body). Quem está lendo outra parte da página não perde o lugar.
  const focusedFor = useRef(-1);
  const focusRetryButton = (el: HTMLButtonElement | null) => {
    if (!el || focusedFor.current === attempt) return;
    focusedFor.current = attempt;
    const a = document.activeElement;
    if (attempt > 0 || !a || a === document.body) el.focus({ preventScroll: attempt === 0 });
  };
  // Depois de "Tentar de novo" dar certo, o foco vai para a esteira ativa.
  const focusMountedApp = (el: HTMLDivElement | null) => {
    if (!el || attempt === 0 || focusedFor.current === attempt + 1000) return;
    focusedFor.current = attempt + 1000;
    requestAnimationFrame(() => el.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
  };

  function retry() {
    if (attempt >= 1) {
      // 2ª falha seguida: o runtime pode ter guardado o chunk recusado. Recarrega já nos Bastidores.
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", `${pathname}${search}#fluxo-bastidores`);
      window.location.reload();
      return;
    }
    setApp(() => lazy(loaders[lang]));
    setAttempt((n) => n + 1);
  }

  return (
    <div className="flex flex-col items-start gap-4">
      <HarnessBoundary
        key={attempt}
        renderError={() => (
          <>
            {fallback}
            {caption}
            <StatusRow>
              <p role="alert" className="text-sm text-papel-300">
                {kit.demoErrorRetry}
              </p>
              <button ref={focusRetryButton} type="button" onClick={retry} className={buttonClasses("secondary", "sm")}>
                {kit.retry}
              </button>
            </StatusRow>
          </>
        )}
      >
        <Suspense
          fallback={
            <>
              {fallback}
              {caption}
              <StatusRow>
                <p role="status" className="text-sm text-papel-400">
                  {kit.loadingDemo}
                </p>
              </StatusRow>
            </>
          }
        >
          <div ref={focusMountedApp} className="contents">
            <App title={title} />
          </div>
          {caption}
          <StatusRow />
        </Suspense>
      </HarnessBoundary>
    </div>
  );
}

/** Demo "Bastidores" (§3): replay só de leitura do registro real, montado perto da viewport. */
export default function HarnessDemo({ lang, title, fallback, caption }: HarnessDemoProps) {
  return (
    <LazyDemo
      lang={lang}
      trigger="viewport"
      rootMargin="200px"
      // Antes do gatilho o LazyDemo põe o botão "Abrir demo" (min-h-11) no lugar da StatusRow.
      fallback={
        <>
          {fallback}
          {caption}
        </>
      }
    >
      <Island lang={lang} title={title} fallback={fallback} caption={caption} />
    </LazyDemo>
  );
}
