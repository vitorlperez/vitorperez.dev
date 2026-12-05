import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n/config";

/**
 * Rótulos de interface do ledger (não são fatos sobre o Vitor: fatos vêm de content/site).
 * Ficam na pasta da esteira porque SiteDict.experience não tem essas chaves; se o piloto as
 * levar para o dicionário, basta trocar a origem aqui.
 */
export type LedgerStrings = {
  /**
   * Linha do status do filtro: "Python: usado em A, B e C (3 de 4 empresas)." `companies` chega
   * já montada (cada nome no tom da empresa, §1.3), por isso o retorno é uma lista de nós.
   */
  usedAt: (tech: string, companies: ReactNode, n: number, total: number) => ReactNode[];
  /** Anúncio ao limpar o filtro. */
  cleared: (total: number) => string;
  /** Texto só para leitor de tela numa linha esmaecida. */
  notUsed: (tech: string) => string;
  moreTech: (n: number) => string;
  /** Título da lista das tecnologias além das 5 da linha, dentro de "Ver resultados" (sem número). */
  otherTech: string;
  /** Chips de stack visíveis por linha (§3.2: ≤ 5 + "+N"). */
  rowTech: number;
  lessTech: string;
  metricsLabel: (company: string) => string;
  source: string;
  highlightsLabel: string;
  listLocale: string;
  /**
   * Faixa estimada pelo Vitor (direcao-v4 §1.1): sempre "min–max", nunca contada nem arredondada.
   * O qualificador mora aqui (não no conteúdo) para nenhuma linha esquecê-lo.
   */
  estimate: {
    qualifier: string;
    /** Valor visual (aria-hidden). */
    shown: (min: string, max: string) => string;
    /** O mesmo valor para leitor de tela ("de 50 a 200"). */
    spoken: (min: string, max: string) => string;
  };
  /** Rótulo da lista de itens de uma área em "Ver especialidades por área". */
  skillsArea: (area: string) => string;
  /** Nome acessível de um item de especialidade que filtra o ledger. */
  skillFilter: (tech: string) => string;
};

const STRINGS: Record<Lang, LedgerStrings> = {
  pt: {
    usedAt: (t, c, n, total) => [`${t}: usado em `, c, ` (${n} de ${total} empresas).`],
    cleared: (total) => `Filtro removido. Mostrando as ${total} empresas.`,
    notUsed: (t) => `Não usei ${t}.`,
    moreTech: (n) => `Mais ${n} tecnologias`,
    otherTech: "Outras tecnologias",
    rowTech: 5,
    lessTech: "Menos tecnologias",
    metricsLabel: (c) => `Números públicos da ${c}`,
    source: "fonte",
    highlightsLabel: "Resultados",
    listLocale: "pt-BR",
    estimate: {
      qualifier: "estimativa minha",
      shown: (a, b) => `${a}–${b}`,
      spoken: (a, b) => `de ${a} a ${b}`,
    },
    skillsArea: (a) => `Especialidades em ${a}`,
    skillFilter: (t) => `Filtrar experiências por ${t}`,
  },
  en: {
    usedAt: (t, c, n, total) => [`${t}: used at `, c, ` (${n} of ${total} companies).`],
    cleared: (total) => `Filter cleared. Showing all ${total} companies.`,
    notUsed: (t) => `I didn't use ${t}.`,
    moreTech: (n) => `${n} more technologies`,
    otherTech: "Other technologies",
    rowTech: 5,
    lessTech: "Fewer technologies",
    metricsLabel: (c) => `Public figures from ${c}`,
    source: "source",
    highlightsLabel: "Results",
    listLocale: "en",
    estimate: {
      qualifier: "my estimate",
      shown: (a, b) => `${a}–${b}`,
      spoken: (a, b) => `${a} to ${b}`,
    },
    skillsArea: (a) => `${a} skills`,
    skillFilter: (t) => `Filter experience by ${t}`,
  },
};

export function getLedgerStrings(lang: Lang): LedgerStrings {
  return STRINGS[lang];
}
