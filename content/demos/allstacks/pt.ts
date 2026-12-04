import type { AllstacksCopy } from "./types";

// Textos das respostas em português (só no chunk da demo).

export const copy: AllstacksCopy = {
  locale: "pt-BR",
  teams: { platform: "Plataforma", payments: "Pagamentos", mobile: "Mobile" },
  months: [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ],
  metrics: {
    cycle: { name: "cycle time médio", axis: "Cycle time (dias)", trend: "Cycle time", unit: "{v} dias" },
    throughput: { name: "throughput", axis: "Itens concluídos", trend: "Throughput", unit: "{v} itens" },
    review: {
      name: "tempo médio de revisão de PR",
      axis: "Revisão de PR (horas)",
      trend: "Tempo de revisão de PR",
      unit: "{v} h",
    },
  },
  periodAll: "de agosto a outubro",
  periodAllShort: "agosto a outubro",
  periodMonth: "em {month}",
  teamsAll: "todos",
  and: " e ",
  views: { rank: "comparação entre times", trend: "evolução por sprint", by_sprint: "comparação entre sprints" },
  chartTitle: {
    rank: "{axis} por time, {period}",
    by_sprint: "{axis} por sprint, {period}",
    trend: "{axis} do time {team}, {period}",
  },
  sentence: {
    rank: {
      max: "Time com maior {metric} {period}: {top}, com {topValue}. Menor: {other}, com {otherValue}.",
      min: "Time com menor {metric} {period}: {top}, com {topValue}. Maior: {other}, com {otherValue}.",
    },
    by_sprint: {
      max: "Sprint com maior {metric} {period}: {top}, com {topValue}. Menor: {other}, com {otherValue}.",
      min: "Sprint com menor {metric} {period}: {top}, com {topValue}. Maior: {other}, com {otherValue}.",
    },
    trend:
      "{metric} do time {team} {period}: de {first} na {firstLabel} para {last} na {lastLabel} ({delta}). Pico na {peakLabel}, com {peak}.",
  },
  table: { team: "Time", sprint: "Sprint" },
  unknown:
    "Não consigo responder isso com estes dados. A demo conhece cycle time, throughput e tempo de revisão de PR de 3 times, de agosto a outubro. Experimente:",
  outOfRange: "Os dados desta demo vão de agosto a outubro; não há sprints em {month}. Experimente:",
};
