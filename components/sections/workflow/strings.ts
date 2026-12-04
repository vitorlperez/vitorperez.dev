import type { Lang } from "@/lib/i18n/config";

/**
 * Rótulos de interface do #fluxo (não são fatos: fatos vêm de content/site). Mesmo padrão de
 * experience/strings.ts; se o piloto levar para o dicionário (V3b), basta trocar a origem aqui.
 */
export type WorkflowStrings = {
  /** Disclosure que guarda o replay dos Bastidores, fechado na carga (decisão do usuário, V5 r3). */
  showReplay: string;
};

const STRINGS: Record<Lang, WorkflowStrings> = {
  pt: { showReplay: "Ver os bastidores" },
  en: { showReplay: "See behind the scenes" },
};

export function getWorkflowStrings(lang: Lang): WorkflowStrings {
  return STRINGS[lang];
}
