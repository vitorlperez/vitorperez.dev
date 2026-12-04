import type { Lang } from "@/lib/i18n/config";

/**
 * Rótulos de interface do ledger (não são fatos sobre o Vitor: fatos vêm de content/site).
 * Ficam na pasta da esteira porque SiteDict.experience não tem essas chaves; se o piloto as
 * levar para o dicionário, basta trocar a origem aqui.
 */
export type LedgerStrings = {
  /** Linha do status do filtro: "Python: usado em A, B e C (3 de 4 empresas)." */
  usedAt: (tech: string, companies: string, n: number, total: number) => string;
  /** Anúncio ao limpar o filtro. */
  cleared: (total: number) => string;
  /** Texto só para leitor de tela numa linha esmaecida. */
  notUsed: (tech: string) => string;
  moreTech: (n: number) => string;
  lessTech: string;
  metricsLabel: (company: string) => string;
  source: string;
  highlightsLabel: string;
  listLocale: string;
};

const STRINGS: Record<Lang, LedgerStrings> = {
  pt: {
    usedAt: (t, c, n, total) => `${t}: usado em ${c} (${n} de ${total} empresas).`,
    cleared: (total) => `Filtro removido. Mostrando as ${total} empresas.`,
    notUsed: (t) => `Não usou ${t}.`,
    moreTech: (n) => `Mais ${n} tecnologias`,
    lessTech: "Menos tecnologias",
    metricsLabel: (c) => `Números públicos da ${c}`,
    source: "fonte",
    highlightsLabel: "Destaques",
    listLocale: "pt-BR",
  },
  en: {
    usedAt: (t, c, n, total) => `${t}: used at ${c} (${n} of ${total} companies).`,
    cleared: (total) => `Filter cleared. Showing all ${total} companies.`,
    notUsed: (t) => `Didn't use ${t}.`,
    moreTech: (n) => `${n} more technologies`,
    lessTech: "Fewer technologies",
    metricsLabel: (c) => `Public figures from ${c}`,
    source: "source",
    highlightsLabel: "Highlights",
    listLocale: "en",
  },
};

export function getLedgerStrings(lang: Lang): LedgerStrings {
  return STRINGS[lang];
}
