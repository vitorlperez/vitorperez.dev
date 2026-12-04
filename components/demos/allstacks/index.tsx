"use client";

import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { LazyDemo } from "@/components/demo-kit/LazyDemo";
import { buttonClasses } from "@/components/ui/Button";
import { ui as uiEn } from "@/content/demos/allstacks/ui-en";
import { ui as uiPt } from "@/content/demos/allstacks/ui-pt";
import type { DemoProps } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { AllstacksBoundary } from "./AllstacksBoundary";
import { AllstacksView, INITIAL_STATE } from "./AllstacksView";

// Um chunk por idioma (app + motor + dataset + respostas do idioma), importado só depois do
// gatilho do LazyDemo (nunca no servidor nem no First Load).
const loaders = {
  pt: () => import("./AllstacksPt"),
  en: () => import("./AllstacksEn"),
} as const;

const UI = { pt: uiPt, en: uiEn } as const;

/**
 * "Print" da janela: o MESMO AllstacksView no estado inicial, inerte e oculto do leitor de tela
 * (a legenda explica a demo). Fallback antes de carregar, placeholder enquanto o chunk baixa e
 * fundo do estado de erro: em todos, a altura é a do app.
 */
function AllstacksReplica({ lang }: { lang: Lang }) {
  const kit = getUiStrings(lang);
  return (
    <div aria-hidden="true" inert className="w-full max-w-demo select-none">
      <AllstacksView ui={UI[lang]} resetLabel={kit.reset} fictionalLabel={kit.fictional} state={INITIAL_STATE} />
    </div>
  );
}

function Caption({ lang }: { lang: Lang }) {
  return <p className="max-w-[68ch] text-sm text-papel-300 text-pretty">{UI[lang].caption}</p>;
}

/** Linha de status com a altura do botão do LazyDemo (min-h-11): trocar estados não mexe na página. */
function StatusRow({ children }: { children?: ReactNode }) {
  return <div className="flex min-h-11 flex-wrap items-center gap-3">{children}</div>;
}

function Island({ lang }: { lang: Lang }) {
  const kit = getUiStrings(lang);
  const [attempt, setAttempt] = useState(0);
  // Cada tentativa cria um import() novo (no inicializador / no clique, nunca no render).
  const [App, setApp] = useState(() => lazy(loaders[lang]));

  // Foco depois de "Tentar de novo": no novo botão (falhou de novo) ou no campo da demo (montou).
  const focusedFor = useRef(0);
  const claim = () => attempt > 0 && focusedFor.current !== attempt && ((focusedFor.current = attempt), true);
  const focusRetryButton = (el: HTMLButtonElement | null) => {
    if (el && claim()) el.focus();
  };
  const focusMountedApp = (el: HTMLDivElement | null) => {
    if (!el || !claim()) return;
    requestAnimationFrame(() => el.querySelector<HTMLInputElement>("input")?.focus());
  };

  function retry() {
    if (attempt >= 1) {
      // 2ª falha seguida: o runtime pode ter guardado o chunk recusado. Recarrega na Allstacks.
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", `${pathname}${search}#experiencia-allstacks`);
      window.location.reload();
      return;
    }
    setApp(() => lazy(loaders[lang]));
    setAttempt((n) => n + 1);
  }

  return (
    <div className="flex flex-col items-start gap-4">
      <AllstacksBoundary
        key={attempt}
        renderError={() => (
          <>
            <AllstacksReplica lang={lang} />
            <Caption lang={lang} />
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
              <AllstacksReplica lang={lang} />
              <Caption lang={lang} />
              <StatusRow>
                <p role="status" className="text-sm text-papel-400">
                  {kit.loadingDemo}
                </p>
              </StatusRow>
            </>
          }
        >
          <div ref={focusMountedApp} className="w-full max-w-demo">
            <App />
          </div>
          <Caption lang={lang} />
          <StatusRow />
        </Suspense>
      </AllstacksBoundary>
    </div>
  );
}

/**
 * Demo da Allstacks (§6.3). O ledger só monta este componente depois do "Ver na prática", então o
 * gatilho é a viewport: o clique da pessoa já foi o pedido, sem um segundo "Abrir demo".
 */
export default function AllstacksDemo({ lang }: DemoProps) {
  return (
    <LazyDemo
      lang={lang}
      trigger="viewport"
      rootMargin="200px"
      fallback={
        <>
          <AllstacksReplica lang={lang} />
          <Caption lang={lang} />
        </>
      }
    >
      <Island lang={lang} />
    </LazyDemo>
  );
}
