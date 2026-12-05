"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { buttonClasses } from "./Button";

// Invoker Commands (command/commandfor) ainda não estão nos tipos do React: o React só repassa o atributo.
declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- a assinatura precisa repetir o genérico do React
  interface ButtonHTMLAttributes<T> {
    command?: string;
    commandfor?: string;
  }
}

export type DialogProps = {
  /** id do <dialog>. */
  id: string;
  /** Título do modal (nomeia o diálogo via aria-labelledby e recebe o foco ao abrir). */
  title: ReactNode;
  /** Texto do botão que abre: verbo + objeto ("Reproduzir meu setup"). */
  triggerLabel: ReactNode;
  /** aria-label do botão X do cabeçalho ("Fechar" / "Close"). */
  closeLabel: string;
  /** Conteúdo: renderizado no servidor dentro do <dialog> (fica no HTML, indexável). */
  children: ReactNode;
  /** Nível do título no outline do documento. Padrão: 2. */
  headingLevel?: 2 | 3;
  /** Classes do botão que abre (padrão: buttonClasses("secondary", "sm")). */
  triggerClassName?: string;
  /** Classes extras da área de conteúdo (rola dentro do modal). */
  bodyClassName?: string;
};

/**
 * Modal de documento à parte (direcao-v2.md §3.3): <dialog> nativo + showModal().
 * - Abre por Invoker Commands (antes de hidratar, onde houver suporte) ou pelo onClick (fallback).
 *   Baseline: sem JS, só abre onde há Invoker Commands; sem eles o conteúdo fica no HTML (busca,
 *   indexação), mas o gatilho espera a hidratação. O site já depende de JS, então é aceitável.
 * - Foco no título: logo depois do showModal() (fallback) ou no evento toggle (command).
 * - Foco inicial no título (tabindex -1); ao fechar, volta para quem abriu.
 * - Fecha com Esc (nativo), com o X (<form method="dialog">, funciona sem JS) e com clique no fundo
 *   (closedby="any"; fallback por coordenada onde não houver suporte).
 * - Motion e trava de rolagem no globals.css (.ui-dialog); RM: só opacidade.
 */
export function Dialog({
  id,
  title,
  triggerLabel,
  closeLabel,
  children,
  headingLevel = 2,
  triggerClassName,
  bodyClassName,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = `${id}-titulo`;
  const Heading = headingLevel === 3 ? "h3" : "h2";

  const open = (opener: Element | null, viaCommand = false) => {
    const d = dialogRef.current;
    if (!d) return;
    openerRef.current = opener instanceof HTMLElement && opener !== document.body ? opener : triggerRef.current;
    // Com Invoker Commands quem abre é o command="show-modal" do gatilho, depois do click; chamar
    // showModal() aqui também faria o navegador avisar "already open" no console.
    if (viaCommand && "command" in HTMLButtonElement.prototype) return;
    if (!d.open) d.showModal();
    titleRef.current?.focus();
  };

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onToggle = (e: Event) => {
      if ((e as ToggleEvent).newState === "open") titleRef.current?.focus();
    };
    const onClose = () => {
      (openerRef.current ?? triggerRef.current)?.focus();
      openerRef.current = null;
    };
    // Fallback de closedby="any": o <dialog> não tem padding e o painel o preenche, então um clique
    // cujo alvo é o próprio <dialog> veio do fundo (::backdrop).
    const onClick = (e: MouseEvent) => {
      if (e.target === d && !("closedBy" in HTMLDialogElement.prototype)) d.close();
    };
    d.addEventListener("toggle", onToggle);
    d.addEventListener("close", onClose);
    d.addEventListener("click", onClick);
    return () => {
      d.removeEventListener("toggle", onToggle);
      d.removeEventListener("close", onClose);
      d.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-controls={id}
        commandfor={id}
        command="show-modal"
        onClick={(e) => open(e.currentTarget, true)}
        className={triggerClassName ?? buttonClasses("secondary", "sm")}
      >
        {triggerLabel}
      </button>
      <dialog ref={dialogRef} id={id} aria-labelledby={titleId} closedby="any" className="ui-dialog">
        <div className="ui-dialog__panel">
          {/* Classes no globals.css (.ui-dialog__*): mantém a ilha ≤ 1 KB gz (§5). */}
          <header className="ui-dialog__head">
            <Heading ref={titleRef} id={titleId} tabIndex={-1} className="ui-dialog__title">
              {title}
            </Heading>
            <form method="dialog">
              <button type="submit" aria-label={closeLabel} className="ui-dialog__close">
                <X aria-hidden="true" />
              </button>
            </form>
          </header>
          <div className={`ui-dialog__body ${bodyClassName ?? ""}`}>{children}</div>
        </div>
      </dialog>
    </>
  );
}
