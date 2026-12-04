import type { Transition } from "framer-motion";

/** Tokens de movimento — direcao.md §3. Espelhados em CSS (--duration-*, --ease-*). */
export const EASE = {
  outExpo: [0.16, 1, 0.3, 1],
  standard: [0.2, 0, 0, 1],
  inQuick: [0.4, 0, 1, 1],
} as const;

export const DURATION = {
  /** hover de cor, pressionar, check de "copiado" */
  micro: 0.14,
  /** abrir/fechar ledger, troca de estado de demo, sheet */
  ui: 0.24,
  /** resposta entrando, citação destacando a seção-alvo */
  reveal: 0.48,
} as const;

/** Digitação automática da 1ª pergunta: 28ms/caractere, máx. 1.4s no total. */
export const TYPE_MS_PER_CHAR = 28;
export const TYPE_MAX_MS = 1400;
/** "Streaming" da resposta palavra a palavra. */
export const STREAM_MS_PER_WORD = 12;
/** Tempo que o sublinhado ocre da seção-alvo fica visível. */
export const CITATION_HIGHLIGHT_MS = 1200;

export const transitions = {
  micro: { duration: DURATION.micro, ease: EASE.standard },
  ui: { duration: DURATION.ui, ease: EASE.outExpo },
  reveal: { duration: DURATION.reveal, ease: EASE.outExpo },
} satisfies Record<string, Transition>;

/** Duração total da digitação para um texto, respeitando o teto. */
export function typingStepMs(text: string): number {
  if (text.length === 0) return 0;
  return Math.min(TYPE_MS_PER_CHAR, TYPE_MAX_MS / text.length);
}
