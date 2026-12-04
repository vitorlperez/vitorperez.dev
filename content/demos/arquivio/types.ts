/**
 * Dados da demo do Arquivio (direcao.md §6.1, esteira E5). Tudo aqui é FICTÍCIO: a empresa
 * "Cooperativa Tapajós", os documentos e os trechos foram inventados para a demo.
 * PT e EN implementam o mesmo ArquivioDemoData.
 */

/** Fonte do documento: só texto + ícone genérico (§6: nada de marca de terceiros na UI). */
export type DocSource = "drive" | "onedrive" | "notion" | "clickup";

export type DemoPassage = {
  text: string;
  /**
   * "Embedding simulado": ids de conceito (chaves de `concepts`) pré-calculados para o trecho.
   * A busca semântica compara os conceitos da consulta com estes. O 1º é o conceito PRINCIPAL
   * (sobre o que o trecho é); ele pesa mais no ranking.
   */
  concepts: string[];
};

export type DemoDoc = {
  id: string;
  title: string;
  /** Nome de arquivo literal (vai em mono). */
  file: string;
  source: DocSource;
  passages: DemoPassage[];
};

/**
 * Conceito do "espaço vetorial" simulado: rótulo exibido + termos (normalizados ou não; o motor
 * normaliza) que puxam a consulta para ele. Termos com espaço casam como frase.
 */
export type DemoConcept = { label: string; terms: string[] };

/** Referência a um trecho: [id do documento, índice do trecho]. */
export type PassageRef = [docId: string, passage: number];

export type DemoQuestion = {
  question: string;
  /** Resposta pré-escrita a partir dos trechos citados. */
  answer: string;
  citations: PassageRef[];
};

export type ArquivioDemoData = {
  /** Nome da empresa fictícia. */
  org: string;
  docs: DemoDoc[];
  concepts: Record<string, DemoConcept>;
  /** Palavras ignoradas pela busca (artigos, verbos auxiliares…), já sem acento. */
  stopwords: string[];
  /** Consultas sugeridas no modo busca (mostram a diferença textual × semântica). */
  searchSuggestions: string[];
  questions: DemoQuestion[];
  sources: Record<DocSource, string>;
  ui: {
    tabsLabel: string;
    tabSearch: string;
    tabAsk: string;
    searchLabel: string;
    searchPlaceholder: string;
    askLabel: string;
    askPlaceholder: string;
    submitSearch: string;
    submitAsk: string;
    clear: string;
    modeLabel: string;
    modeText: string;
    modeSemantic: string;
    modeTextHint: string;
    modeSemanticHint: string;
    /** Aviso visível de que a semântica é simulada (§1 honestidade), sob os cartões de modo. */
    semanticNote: string;
    suggestionsLabel: string;
    /** "{n}" = quantidade. */
    resultsCount: { zero: string; one: string; other: string };
    /** Termos que a busca textual exigiu; "{terms}" = lista. */
    textReason: string;
    /** Prefixo da explicação semântica (seguido de "termo → conceito"). */
    semanticReason: string;
    noTextResults: string;
    noSemanticResults: string;
    libraryTitle: string;
    /** "{docs}" e "{passages}". */
    libraryMeta: string;
    /** Trechos extras do mesmo documento; "{n}" = quantidade. */
    morePassages: { zero: string; one: string; other: string };
    passageLabel: string;
    openDoc: string;
    backToResults: string;
    viewerLabel: string;
    answerLabel: string;
    citationsLabel: string;
    /** Rodapé honesto da resposta (sem LLM na demo). */
    answerNote: string;
    composedIntro: string;
    noAnswer: string;
    stepsTitle: string;
    steps: { title: string; detail: string }[];
    stepDone: string;
    stepCurrent: string;
  };
  /** Legenda da demo (2 frases): o que ela mostra. Aparece abaixo da janela em todos os estados. */
  fallback: {
    sentences: [string, string];
  };
  /** Rótulos dos nós do diagrama de arquitetura da seção. */
  architecture: {
    nodes: { title: string; detail: string }[];
  };
};
