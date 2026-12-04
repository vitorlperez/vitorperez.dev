/** Dados da demo Allstacks (§6.3). Tudo fictício: times, sprints, números e consulta. */

export type MetricId = "cycle" | "throughput" | "review";
export type TeamId = "platform" | "payments" | "mobile";

export type Sprint = {
  /** Rótulo curto do eixo X ("S1"). */
  label: string;
  /** Mês de início (1–12). */
  month: number;
};

/** 3 times × 6 sprints × 3 métricas. Neutro de idioma: os nomes vêm de AllstacksCopy. */
export type Dataset = {
  sprints: readonly Sprint[];
  teams: readonly TeamId[];
  /** values[métrica][time][i] = valor da sprint i. */
  values: Record<MetricId, Record<TeamId, readonly number[]>>;
};

/**
 * Vocabulário aceito na pergunta, em PT e EN ao mesmo tempo (quem escreve em inglês na página
 * em português também é entendido). Entradas já sem acento; "*" no fim de uma palavra = prefixo.
 */
export type Lexicon = {
  metrics: Record<MetricId, readonly string[]>;
  teams: Record<TeamId, readonly string[]>;
  /** months[n-1] = nomes do mês n. */
  months: readonly (readonly string[])[];
  /** "menor", "lowest"… → ordem crescente. */
  min: readonly string[];
  /** "melhor": depende da métrica (throughput ↑, tempos ↓). */
  best: readonly string[];
  /** "pior": o contrário de "melhor". */
  worst: readonly string[];
  /** Pede o recorte por sprint. */
  sprint: readonly string[];
  /** Pede o recorte por time (desempata com "sprint"). */
  team: readonly string[];
};

/** Textos da janela. Vão no First Load (desenham a réplica estática); o resto fica em ./pt|en. */
export type AllstacksUi = {
  title: string;
  /** 2 frases sob a janela: o que a demo mostra. */
  caption: string;
  /** Aviso dentro da janela: não são dados da Allstacks. */
  disclaimer: string;
  askLabel: string;
  placeholder: string;
  ask: string;
  errEmpty: string;
  suggestionsLabel: string;
  /** Exatamente 4 perguntas (o teste confere que todas têm resposta). */
  suggestions: readonly [string, string, string, string];
  questionLabel: string;
  noQuestion: string;
  readLabel: string;
  slots: { metric: string; teams: string; period: string; view: string };
  queryLabel: string;
  queryEmpty: string;
  answerLabel: string;
  emptyAnswer: string;
  running: string;
};

export type ViewKind = "rank" | "trend" | "by_sprint";

/** Textos das respostas (só no chunk da demo, um por idioma). {chaves} são preenchidas pelo motor. */
export type AllstacksCopy = {
  locale: string;
  teams: Record<TeamId, string>;
  /** months[n-1] = nome do mês n, minúsculo como no meio da frase. */
  months: readonly string[];
  metrics: Record<
    MetricId,
    {
      /** No meio da frase do ranking ("cycle time médio"). */
      name: string;
      /** Título do gráfico, com unidade ("Cycle time (dias)"). */
      axis: string;
      /** Na frase de evolução ("Cycle time"). */
      trend: string;
      /** Valor com unidade: "{v} dias". */
      unit: string;
    }
  >;
  /** Período sem filtro de mês: na frase ("de agosto a outubro") e no resumo ("agosto a outubro"). */
  periodAll: string;
  periodAllShort: string;
  /** "em {month}" */
  periodMonth: string;
  teamsAll: string;
  /** Junta dois ou mais times: " e ". */
  and: string;
  views: Record<ViewKind, string>;
  chartTitle: Record<ViewKind, string>;
  sentence: {
    rank: { max: string; min: string };
    by_sprint: { max: string; min: string };
    trend: string;
  };
  table: { team: string; sprint: string };
  unknown: string;
  /** {month} */
  outOfRange: string;
};
