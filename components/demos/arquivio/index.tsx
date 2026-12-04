"use client";

import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { LazyDemo } from "@/components/demo-kit/LazyDemo";
import { buttonClasses } from "@/components/ui/Button";
import type { DemoProps } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { ArquivioBoundary } from "./ArquivioBoundary";

// Um chunk por idioma (app compartilhado + dados do idioma). Só é importado depois do gatilho
// do LazyDemo (nunca no servidor nem no First Load).
const loaders = {
  pt: () => import("./ArquivioPt"),
  en: () => import("./ArquivioEn"),
} as const;

export type ArquivioDemoProps = DemoProps & {
  /** Título da janela (dict.arquivio.demoTitle). */
  title?: string;
  /**
   * "Print" estático da janela (ArquivioReplica, renderizado no servidor): fallback sem JS,
   * placeholder enquanto o chunk baixa (mesma altura do app) e fundo do estado de erro.
   */
  fallback?: ReactNode;
  /** Legenda do que a demo mostra (ArquivioCaption), visível em todos os estados. */
  caption?: ReactNode;
};

/** Linha de status de altura fixa: carregando / erro + "Tentar de novo" / vazia. Evita salto. */
function StatusRow({ children }: { children?: ReactNode }) {
  return <div className="flex min-h-11 flex-wrap items-center gap-3">{children}</div>;
}

function Island({ lang, title, fallback, caption }: Required<Omit<ArquivioDemoProps, "lang">> & { lang: Lang }) {
  const ui = getUiStrings(lang);
  const [attempt, setAttempt] = useState(0);
  // Cada tentativa cria um import() novo (no inicializador / no clique, nunca durante o render).
  const [App, setApp] = useState(() => lazy(loaders[lang]));

  /**
   * Foco depois de "Tentar de novo" (attempt > 0), aplicado quando o alvo MONTA (ref callback):
   * - falhou de novo → o novo botão "Tentar de novo";
   * - deu certo → a aba ativa da demo (primeiro controle).
   * Sem efeito com flag: o botão antigo desmonta antes do efeito (key do boundary muda).
   */
  // Uma vez por tentativa: ref callback com identidade nova é reexecutado a cada render.
  const focusedFor = useRef(0);
  const claim = () => attempt > 0 && focusedFor.current !== attempt && ((focusedFor.current = attempt), true);
  const focusRetryButton = (el: HTMLButtonElement | null) => {
    if (el && claim()) el.focus();
  };
  const focusMountedApp = (el: HTMLDivElement | null) => {
    if (!el || !claim()) return;
    requestAnimationFrame(() => el.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
  };

  function retry() {
    if (attempt >= 1) {
      // 2ª falha seguida: o runtime pode ter guardado o chunk recusado. Recarrega a página já
      // apontando para a seção (#arquivio), para a pessoa voltar ao mesmo lugar.
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", `${pathname}${search}#arquivio`);
      window.location.reload();
      return;
    }
    setApp(() => lazy(loaders[lang]));
    setAttempt((n) => n + 1);
  }

  return (
    <div className="flex flex-col items-start gap-4">
      <ArquivioBoundary
        key={attempt}
        renderError={() => (
          <>
            {fallback}
            {caption}
            <StatusRow>
              <p role="alert" className="text-sm text-papel-300">
                {ui.demoErrorRetry}
              </p>
              <button ref={focusRetryButton} type="button" onClick={retry} className={buttonClasses("secondary", "sm")}>
                {ui.retry}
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
                  {ui.loadingDemo}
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
      </ArquivioBoundary>
    </div>
  );
}

/** Demo do Arquivio (§6.1): monta ao chegar perto da viewport (rootMargin 200px). */
export default function ArquivioDemo({ lang, title = "Arquivio", fallback = null, caption = null }: ArquivioDemoProps) {
  return (
    <LazyDemo
      lang={lang}
      trigger="viewport"
      rootMargin="200px"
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
