"use client";

import { lazy, Suspense, useRef, useState } from "react";
import { LazyDemo } from "@/components/demo-kit/LazyDemo";
import { buttonClasses } from "@/components/ui/Button";
import type { DemoProps } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { EstocaBoundary } from "./EstocaBoundary";

/*
 * First Load: este arquivo só leva os loaders, o boundary e as strings do kit (já carregadas).
 * Janela, textos e pedidos vêm num chunk por idioma, baixado quando a demo monta.
 *
 * Por que não há réplica estática aqui: o ledger (client) só monta <EstocaDemo> depois do clique
 * em "Ver na prática". A demo não existe no HTML exportado, então uma réplica só cobriria os
 * milissegundos do download, e custava ~4,6 KiB gz no First Load de todo visitante. Enquanto o
 * chunk baixa aparece uma linha de status com a MESMA altura (min-h-11) do botão do LazyDemo e da
 * linha de erro com "Tentar de novo": carregando ⇄ erro não mudam a altura. A janela cresce uma
 * única vez, logo após o clique da pessoa e abaixo dele (o download começa no mount, ver rootMargin).
 */
const loaders = {
  pt: () => import("./EstocaPt"),
  en: () => import("./EstocaEn"),
} as const;

/** Mesma altura do botão do LazyDemo (min-h-11). */
const statusRow = "flex min-h-11 flex-wrap items-center gap-3";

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
      // 2ª falha seguida: o runtime pode ter guardado o chunk recusado. Recarrega na Estoca.
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", `${pathname}${search}#experiencia-estoca`);
      window.location.reload();
      return;
    }
    setApp(() => lazy(loaders[lang]));
    setAttempt((n) => n + 1);
  }

  return (
    <EstocaBoundary
      key={attempt}
      renderError={() => (
        <div className={statusRow}>
          <p role="alert" className="text-sm text-papel-300">
            {kit.demoErrorRetry}
          </p>
          <button ref={focusRetryButton} type="button" onClick={retry} className={buttonClasses("secondary", "sm")}>
            {kit.retry}
          </button>
        </div>
      )}
    >
      <Suspense
        fallback={
          <div className={statusRow}>
            <p role="status" className="text-sm text-papel-400">
              {kit.loadingDemo}
            </p>
          </div>
        }
      >
        <div ref={focusMountedApp} className="w-full">
          <App />
        </div>
      </Suspense>
    </EstocaBoundary>
  );
}

/**
 * Demo da Estoca (§6.2). O ledger só monta este componente depois do "Ver na prática": esse clique
 * já é o pedido, então o gatilho é a viewport com margem larga (3 telas), e o download começa no
 * mount mesmo com a janela abaixo da dobra. Sem segundo "Abrir demo" e sem a página crescer no meio
 * de uma rolagem posterior (F1 da E6).
 */
export default function EstocaDemo({ lang }: DemoProps) {
  return (
    <LazyDemo lang={lang} trigger="viewport" rootMargin="300% 0px" fallback={null}>
      <Island lang={lang} />
    </LazyDemo>
  );
}
