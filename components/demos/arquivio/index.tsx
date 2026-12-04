"use client";

import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { ArquivioBoundary } from "./ArquivioBoundary";

// Um chunk por idioma (app compartilhado + dados do idioma). Só é importado depois do gatilho
// (nunca no servidor nem no First Load).
const loaders = {
  pt: () => import("./ArquivioPt"),
  en: () => import("./ArquivioEn"),
} as const;

/** Janela larga: a demo monta sozinha perto da viewport, no mesmo retângulo 16:10 do pôster (CLS 0). */
const WIDE = "(min-width: 768px)";

export type ArquivioDemoProps = {
  lang: Lang;
  /** Pôster (imagem de exemplo, renderizada no servidor): fallback sem JS, placeholder e fundo do erro. */
  poster: ReactNode;
  /** Legenda do que a demo mostra (ArquivioCaption), visível em todos os estados. */
  caption?: ReactNode;
  /** Botão "Ampliar imagem" + modal (Dialog do servidor). Fica à direita, em todos os estados. */
  zoom?: ReactNode;
  /** Rótulos: "Abrir demo interativa" e "Carregando demo…". */
  openLabel: string;
  loadingLabel: string;
};

/**
 * Demo do Arquivio (V7, direcao-v2 §4.3). Antes do gatilho: o pôster numa janela 16:10 com
 * "Abrir demo interativa". Gatilho: o botão, ou (só na janela larga) chegar a 200px da viewport.
 * Na janela estreita a demo precisa de mais altura que o pôster, então só abre pelo botão (a troca
 * de altura vem de um clique e não conta como CLS). Falha do chunk: pôster + "Tentar de novo".
 */
const noopSubscribe = () => () => {};

export default function ArquivioDemo({ lang, poster, caption = null, zoom = null, openLabel, loadingLabel }: ArquivioDemoProps) {
  const ui = getUiStrings(lang);
  const [active, setActive] = useState(false);
  // Sem JS o botão "Abrir demo interativa" não faria nada: fica invisível (ocupando o lugar, sem CLS)
  // até hidratar. O pôster com alt e o "Ampliar imagem" (Dialog nativo) seguem funcionando.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [attempt, setAttempt] = useState(0);
  // Cada tentativa cria um import() novo (no inicializador / no clique, nunca durante o render).
  const [App, setApp] = useState(() => lazy(loaders[lang]));
  const frame = useRef<HTMLDivElement>(null);
  const fromButton = useRef(false);

  useEffect(() => {
    if (active) return;
    const node = frame.current;
    if (!node || typeof IntersectionObserver === "undefined" || !window.matchMedia(WIDE).matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [active]);

  /**
   * Foco quando a demo monta por ação da pessoa (botão ou "Tentar de novo"): a aba ativa da casca.
   * Ref callback (uma vez por montagem): o alvo só existe depois que o chunk chega.
   */
  const focusMountedApp = (el: HTMLDivElement | null) => {
    if (!el || !fromButton.current) return;
    fromButton.current = false;
    requestAnimationFrame(() => el.querySelector<HTMLElement>('[aria-current="page"]')?.focus());
  };
  const focusRetryButton = (el: HTMLButtonElement | null) => {
    if (el && fromButton.current) el.focus();
  };

  function open() {
    fromButton.current = true;
    setActive(true);
  }

  function retry() {
    fromButton.current = true;
    if (attempt >= 1) {
      // 2ª falha seguida: o runtime pode ter guardado o chunk recusado. Recarrega já em #arquivio.
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", `${pathname}${search}#arquivio`);
      window.location.reload();
      return;
    }
    setApp(() => lazy(loaders[lang]));
    setAttempt((n) => n + 1);
  }

  const posterBox = <div className="h-full w-full [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:object-left-top">{poster}</div>;
  const row = (left: ReactNode) => (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
      <div className="flex min-h-11 flex-wrap items-center gap-3">{left}</div>
      {zoom}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Território do Arquivio (§1.3): fio superior e spotlight no verde real. */}
      <div
        ref={frame}
        data-brand="arquivio"
        data-spotlight=""
        className="relative w-full max-w-demo overflow-hidden rounded-window border border-linha-700 border-t-2 border-t-brand bg-rio-800 shadow-window"
      >
        {/* ≥md a janela tem no mínimo 32rem de altura (a 768–1024 o 16:10 daria 390–440px e a resposta
            sumiria atrás do composer); a mesma regra vale para o pôster, então a troca não desloca nada. */}
        <div className={cx("relative w-full md:min-h-[32rem]", active ? "h-[36rem] md:aspect-[16/10] md:h-auto" : "aspect-[16/10]")}>
          {active ? (
            <ArquivioBoundary
              key={attempt}
              renderError={() => (
                <>
                  {posterBox}
                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-3 bg-rio-950/90 px-4 py-3">
                    <p role="alert" className="text-sm text-papel-300">
                      {ui.demoErrorRetry}
                    </p>
                    <button ref={focusRetryButton} type="button" onClick={retry} className={buttonClasses("secondary", "sm")}>
                      {ui.retry}
                    </button>
                  </div>
                </>
              )}
            >
              <Suspense
                fallback={
                  <>
                    {posterBox}
                    <p role="status" className="sr-only">
                      {loadingLabel}
                    </p>
                  </>
                }
              >
                <div ref={focusMountedApp} className="h-full">
                  <App />
                </div>
              </Suspense>
            </ArquivioBoundary>
          ) : (
            posterBox
          )}
        </div>
      </div>
      {row(
        active ? null : (
          <button type="button" onClick={open} aria-hidden={hydrated ? undefined : true} tabIndex={hydrated ? undefined : -1} className={cx(buttonClasses("secondary", "md"), !hydrated && "invisible")}>
            {openLabel}
          </button>
        ),
      )}
      {caption}
    </div>
  );
}
