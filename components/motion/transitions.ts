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

/**
 * Tokens do adendo de motion (E12), em exports soltos e não dentro de EASE/DURATION: o hero
 * importa esses objetos no caminho inicial, e export solto sai do bundle de quem não usa.
 * Espelham --ease-out-soft, --ease-spring, --duration-enter/draw no globals.css.
 */
export const EASE_OUT_SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";
export const EASE_SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
export const DURATION_ENTER_MS = 720;
export const DURATION_DRAW_MS = 900;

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
