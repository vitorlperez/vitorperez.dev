"use client";

import { type ComponentType, useCallback, useRef, useState } from "react";
import type { SiteDict } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import type { IndexSheetProps } from "./IndexSheet";
import { NavList } from "./NavList";

export type IndexSheetLabels = {
  items: SiteDict["nav"]["items"];
  lang: Lang;
  label: string;
  openLabel: string;
  closeLabel: string;
  loadingLabel: string;
  errorLabel: string;
  retryLabel: string;
};

// Framer Motion só entra aqui, num chunk baixado no primeiro toque/foco do botão (_vercel.md).
// import() manual (não next/dynamic) para tratar a falha do chunk: a promessa rejeitada é
// descartada, então "Tentar de novo" baixa outra vez.
let sheetPromise: Promise<ComponentType<IndexSheetProps>> | null = null;
function loadSheet() {
  sheetPromise ??= import("./IndexSheet")
    .then((mod) => mod.default)
    .catch((error: unknown) => {
      sheetPromise = null;
      throw error;
    });
  return sheetPromise;
}
const prefetch = () => {
  loadSheet().catch(() => {
    /* o clique tenta de novo e mostra o fallback */
  });
};

export function IndexSheetTrigger({ items, lang, label, openLabel, closeLabel, loadingLabel, errorLabel, retryLabel }: IndexSheetLabels) {
  const [Sheet, setSheet] = useState<ComponentType<IndexSheetProps> | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fallbackRef = useRef<HTMLDialogElement>(null);
  const restoreFocus = useRef(true);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  const openSheet = () => {
    if (Sheet) {
      setOpen(true);
      return;
    }
    setLoading(true);
    loadSheet()
      .then((Component) => {
        setSheet(() => Component);
        setOpen(true);
      })
      .catch(() => {
        // Fallback sem Framer: <dialog> nativo (Esc, foco preso e fundo inerte vêm do navegador).
        restoreFocus.current = true;
        fallbackRef.current?.showModal();
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={Sheet ? "indice-sheet" : undefined}
        aria-label={openLabel}
        aria-busy={loading || undefined}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        onClick={openSheet}
        className="inline-flex min-h-11 items-center rounded-control px-3 text-sm font-semibold text-papel-50 transition-colors duration-(--duration-micro) ease-standard hover:bg-rio-800 aria-busy:cursor-progress aria-busy:text-papel-400"
      >
        {label}
      </button>
      <span role="status" className="sr-only">
        {loading ? loadingLabel : ""}
      </span>

      {Sheet && <Sheet open={open} onClose={close} items={items} lang={lang} label={label} closeLabel={closeLabel} />}

      <dialog
        ref={fallbackRef}
        aria-labelledby="indice-fallback-titulo"
        onClose={() => {
          if (restoreFocus.current) buttonRef.current?.focus();
        }}
        className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none rounded-t-window border-t border-linha-700 bg-rio-900 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-papel-50 shadow-window backdrop:bg-rio-950/80 lg:hidden"
      >
        <h2 id="indice-fallback-titulo" className="text-sm text-papel-400">
          {label}
        </h2>
        <p className="mt-2 text-sm text-papel-300">{errorLabel}</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              restoreFocus.current = false;
              fallbackRef.current?.close();
              openSheet();
            }}
            className="inline-flex min-h-11 items-center rounded-control border border-controle-500 px-3 text-sm font-semibold transition-colors duration-(--duration-micro) ease-standard hover:bg-rio-800"
          >
            {retryLabel}
          </button>
          <button
            type="button"
            onClick={() => fallbackRef.current?.close()}
            className="inline-flex min-h-11 items-center rounded-control px-3 text-sm text-papel-300 transition-colors duration-(--duration-micro) ease-standard hover:bg-rio-800 hover:text-papel-50"
          >
            {closeLabel}
          </button>
        </div>
        <nav aria-labelledby="indice-fallback-titulo" className="mt-2 text-lg">
          <NavList
            items={items}
            lang={lang}
            onNavigate={() => {
              restoreFocus.current = false;
              fallbackRef.current?.close();
            }}
          />
        </nav>
      </dialog>
    </>
  );
}
