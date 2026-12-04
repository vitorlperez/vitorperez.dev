"use client";

import { AnimatePresence, m } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { transitions } from "@/components/motion/transitions";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./Button";

export type CopyButtonProps = {
  /** Texto copiado para a área de transferência. */
  value: string;
  label: string;
  copiedLabel: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

const RESET_MS = 2000;

/** Copia `value`; o ícone vira check com um "pop" curto (§3) e o rótulo é anunciado. */
export function CopyButton({ value, label, copiedLabel, variant = "secondary", size = "md", className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // Sem permissão de clipboard: não finge sucesso.
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), RESET_MS);
  }

  return (
    <button type="button" onClick={handleCopy} className={buttonClasses(variant, size, className)}>
      <span className="relative inline-flex size-4" aria-hidden="true">
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={copied ? "check" : "copy"}
            className="absolute inset-0 inline-flex"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={transitions.micro}
          >
            {copied ? <Check className="size-4" strokeWidth={2} /> : <Copy className="size-4" strokeWidth={1.75} />}
          </m.span>
        </AnimatePresence>
      </span>
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
