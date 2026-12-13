"use client";

import { AnimatePresence, m } from "framer-motion";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { NavList } from "./NavList";
import type { SiteDict } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";

export type IndexSheetProps = {
  open: boolean;
  /** returnFocus=false quando o fechamento vem de um link (o foco segue a âncora). */
  onClose: (returnFocus: boolean) => void;
  items: SiteDict["nav"]["items"];
  lang: Lang;
  label: string;
  closeLabel: string;
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// overflow inline que o <html> tinha antes de abrir (outra esteira pode ter posto um).
let savedOverflow: string | null = null;

function setPageInert(on: boolean) {
  const root = document.documentElement;
  document.querySelectorAll<HTMLElement>("[data-shell-inert]").forEach((el) => {
    el.inert = on;
  });
  if (on && savedOverflow === null) {
    savedOverflow = root.style.overflow;
    root.style.overflow = "hidden";
  } else if (!on && savedOverflow !== null) {
    root.style.overflow = savedOverflow;
    savedOverflow = null;
  }
  if (on) root.dataset.sheetOpen = "true";
  else delete root.dataset.sheetOpen;
}

/** Bottom sheet do índice no mobile: diálogo modal, foco preso, Esc fecha e devolve o foco. */
export default function IndexSheet({ open, onClose: onCloseProp, items, lang, label, closeLabel }: IndexSheetProps) {
  // Tira o inert ANTES de fechar: o foco só volta ao gatilho se ele já não estiver inert.
  const onClose = useCallback(
    (returnFocus: boolean) => {
      setPageInert(false);
      onCloseProp(returnFocus);
    },
    [onCloseProp],
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setPageInert(true);
    closeRef.current?.focus();
    // Marca o item ativo também aqui (o scrollspy só atualiza quando a seção muda).
    const active = document.documentElement.dataset.activeSection;
    panelRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-spy]").forEach((a) => {
      if (a.dataset.spy === active && a.getAttribute("aria-current") !== "page") a.setAttribute("aria-current", "location");
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(true);
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      const inside = panelRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    // Se a janela crescer até o layout com rail, o sheet perde o sentido.
    const mq = window.matchMedia("(min-width: 64rem)");
    const onMq = () => mq.matches && onClose(false);

    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      setPageInert(false);
    };
  }, [open, onClose]);

  // Libera a rolagem (via onClose) antes da navegação por âncora acontecer.
  const onNavigate = () => onClose(false);

  return createPortal(
    <MotionProvider>
      <AnimatePresence>
        {open && (
          <div key="sheet" className="fixed inset-0 z-(--z-sheet) lg:hidden">
            <m.div
              aria-hidden="true"
              className="absolute inset-0 bg-rio-950/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onClose(true)}
            />
            <m.div
              ref={panelRef}
              id="indice-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="indice-sheet-titulo"
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-window border-t border-linha-700 bg-rio-900 px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-window"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
            >
              <div className="flex items-center justify-between">
                <h2 id="indice-sheet-titulo" className="text-sm text-papel-400">
                  {label}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  aria-label={closeLabel}
                  onClick={() => onClose(true)}
                  className="inline-flex size-11 items-center justify-center rounded-control text-papel-300 transition-colors duration-(--duration-micro) ease-standard hover:bg-rio-800 hover:text-papel-50"
                >
                  <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
                </button>
              </div>
              <nav aria-labelledby="indice-sheet-titulo" className="mt-2 text-lg">
                <NavList items={items} lang={lang} onNavigate={onNavigate} />
              </nav>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </MotionProvider>,
    document.body,
  );
}
