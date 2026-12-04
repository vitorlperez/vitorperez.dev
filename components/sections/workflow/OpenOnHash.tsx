"use client";

import { useEffect } from "react";

/**
 * Abre um <details> quando a URL tiver o hash pedido (na carga e no hashchange). Usado nos
 * Bastidores: o "Tentar de novo" da 2ª falha da demo recarrega em #fluxo-bastidores, e a citação
 * da caixa de pergunta aponta para lá; sem isto o replay ficaria fechado. Sem JS, nada muda.
 */
export function OpenOnHash({ hash, target }: { hash: string; target: string }) {
  useEffect(() => {
    const sync = () => {
      if (location.hash !== `#${hash}`) return;
      const d = document.getElementById(target);
      if (d instanceof HTMLDetailsElement) d.open = true;
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [hash, target]);
  return null;
}
