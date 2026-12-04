"use client";

import { Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./Button";
import { cx } from "./cx";

export type CopyButtonProps = {
  /** Texto copiado para a área de transferência. */
  value: string;
  label: string;
  copiedLabel: string;
  /** Mostrado quando o navegador nega o clipboard (http, permissão). getUiStrings(lang).copyFailed. */
  failedLabel: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

type CopyState = "idle" | "copied" | "failed";

const RESET_MS = 2000;

// Troca de ícone só com CSS (opacity + scale, token micro), sem Framer no First Load.
const iconBase =
  "absolute inset-0 size-4 transition-[opacity,scale] duration-(--duration-micro) ease-standard";

function iconState(visible: boolean) {
  return visible ? "opacity-100 scale-100" : "opacity-0 scale-60";
}

/** Copia `value`; o ícone vira check (sucesso) ou X (falha) e o rótulo é anunciado. */
export function CopyButton({
  value,
  label,
  copiedLabel,
  failedLabel,
  variant = "secondary",
  size = "md",
  className,
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function handleCopy() {
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed"; // Sem clipboard: avisa em vez de fingir sucesso.
    }
    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), RESET_MS);
  }

  const text = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label;

  return (
    <button type="button" onClick={handleCopy} data-state={state} className={buttonClasses(variant, size, className)}>
      <span className="relative inline-flex size-4 shrink-0" aria-hidden="true">
        <Copy className={cx(iconBase, iconState(state === "idle"))} strokeWidth={1.75} />
        <Check className={cx(iconBase, iconState(state === "copied"))} strokeWidth={2} />
        <X className={cx(iconBase, "text-papel-300", iconState(state === "failed"))} strokeWidth={2} />
      </span>
      {/*
        Largura estável: rótulo e "copiado" ocupam a mesma célula de grid, e a célula fica com a
        largura do maior dos dois (os medidores são invisíveis e fora da árvore de acessibilidade).
        O texto de falha não entra na reserva (é raro e, longo, alargaria todo botão sem motivo):
        se for maior, o botão só cresce enquanto ele aparece; nunca encolhe.
      */}
      <span className="inline-grid justify-items-start">
        <span aria-live="polite" className="col-start-1 row-start-1">
          {text}
        </span>
        <span aria-hidden="true" className="invisible col-start-1 row-start-1">
          {label}
        </span>
        <span aria-hidden="true" className="invisible col-start-1 row-start-1">
          {copiedLabel}
        </span>
      </span>
    </button>
  );
}
