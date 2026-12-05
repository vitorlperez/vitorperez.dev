import type { Lang } from "@/lib/i18n/config";

/**
 * Rótulos de interface do #fluxo (não são fatos: fatos vêm de content/site). Mesmo padrão de
 * experience/strings.ts; se o piloto levar para o dicionário, basta trocar a origem aqui.
 */
export type WorkflowStrings = {
  /** Disclosure que guarda o replay dos Bastidores, fechado na carga (decisão do usuário, V5 r3). */
  showReplay: string;
  /** Player do diagrama tipo vídeo (direcao-v3-herdr.md §1.3). */
  pause: string;
  resume: string;
  replay: string;
};

const STRINGS: Record<Lang, WorkflowStrings> = {
  pt: { showReplay: "Ver os bastidores", pause: "Pausar", resume: "Continuar", replay: "Repetir" },
  en: { showReplay: "See behind the scenes", pause: "Pause", resume: "Resume", replay: "Replay" },
};

export function getWorkflowStrings(lang: Lang): WorkflowStrings {
  return STRINGS[lang];
}
