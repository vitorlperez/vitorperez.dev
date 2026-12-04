import type { Dataset, Lexicon } from "./types";

// Times e números inventados para a demo. Não são clientes nem dados da Allstacks.
// Sprints de 2 semanas, de agosto a outubro de 2026.

export const dataset: Dataset = {
  sprints: [
    { label: "S1", month: 8 },
    { label: "S2", month: 8 },
    { label: "S3", month: 9 },
    { label: "S4", month: 9 },
    { label: "S5", month: 10 },
    { label: "S6", month: 10 },
  ],
  teams: ["platform", "payments", "mobile"],
  values: {
    // Cycle time médio da sprint, em dias.
    cycle: {
      platform: [4.2, 3.9, 4.5, 4.1, 3.8, 3.6],
      payments: [5.1, 5.6, 5.9, 6.2, 6.8, 6.0],
      mobile: [3.4, 3.8, 4.6, 5.0, 4.4, 4.0],
    },
    // Itens concluídos na sprint.
    throughput: {
      platform: [18, 21, 19, 23, 24, 26],
      payments: [15, 14, 13, 16, 12, 15],
      mobile: [11, 13, 16, 15, 19, 22],
    },
    // Tempo médio até a primeira revisão de PR, em horas.
    review: {
      platform: [9, 8, 10, 7, 6, 6],
      payments: [14, 16, 18, 15, 19, 17],
      mobile: [11, 10, 12, 9, 8, 7],
    },
  },
};

export const lexicon: Lexicon = {
  metrics: {
    cycle: ["cycle time", "tempo de ciclo", "ciclo*", "cycle*"],
    throughput: [
      "throughput",
      "vazao",
      "entreg*",
      "conclu*",
      "itens",
      "item*",
      "finaliz*",
      "deliver*",
      "ship*",
      "complet*",
    ],
    review: [
      "tempo de revisao de pr",
      "tempo de revisao",
      "pr review time",
      "review time",
      "code review",
      "pull request*",
      "revis*",
      "review*",
      "prs",
      "pr",
    ],
  },
  teams: {
    platform: ["plataforma", "platform"],
    payments: ["pagamento*", "payment*"],
    mobile: ["mobile"],
  },
  // Sem abreviações ("set", "out", "may" são palavras comuns em uma das línguas).
  months: [
    ["janeiro", "january"],
    ["fevereiro", "february"],
    ["marco", "march"],
    ["abril", "april"],
    ["maio"],
    ["junho", "june"],
    ["julho", "july"],
    ["agosto", "august"],
    ["setembro", "september"],
    ["outubro", "october"],
    ["novembro", "november"],
    ["dezembro", "december"],
  ],
  min: [
    "menor",
    "menores",
    "menos",
    "mais baixo",
    "mais rapido",
    "minimo",
    "lowest",
    "lower",
    "least",
    "fewest",
    "smallest",
    "shortest",
    "fastest",
    "minimum",
  ],
  best: ["melhor", "melhores", "best", "better"],
  worst: ["pior", "piores", "mais lento", "worst", "worse", "slowest"],
  sprint: ["sprint*"],
  team: ["time", "times", "equipe*", "team*", "squad*"],
};
