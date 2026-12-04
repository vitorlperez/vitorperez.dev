"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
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
  const retryRef = useRef<HTMLButtonElement>(null);
  const focusRetry = useRef(false);

  // Cada tentativa cria um import() novo. Se o runtime do bundler mantiver o chunk recusado em
  // cache, a 2ª falha recarrega a página na âncora da seção (último recurso, ação do usuário).
  // (criado no inicializador / no clique, nunca durante o render).
  const [App, setApp] = useState(() => lazy(loaders[lang]));

  useEffect(() => {
    if (focusRetry.current) {
      focusRetry.current = false;
      retryRef.current?.focus();
    }
  });

  function retry() {
    if (attempt >= 1) {
      window.location.reload();
      return;
    }
    focusRetry.current = true;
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
                {ui.demoError}
              </p>
              <button ref={retryRef} type="button" onClick={retry} className={buttonClasses("secondary", "sm")}>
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
          <App title={title} />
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
