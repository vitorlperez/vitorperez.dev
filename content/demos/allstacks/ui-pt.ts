import type { AllstacksUi } from "./types";

// Textos da janela (vão no First Load: desenham a réplica estática). Respostas ficam em ./pt.ts.

export const ui: AllstacksUi = {
  title: "Métricas de engenharia em linguagem natural",
  caption:
    "Reconstrução didática da ideia em que o Vitor trabalha no time de IA da Allstacks, com Django e LangChain: a pergunta vira uma consulta ao banco, e o resultado volta como frase e gráfico. Aqui não há modelo de linguagem: a leitura da pergunta é local e responde sobre 3 times inventados em 6 sprints.",
  disclaimer: "Times, sprints e números inventados. Não representam clientes nem dados da Allstacks.",
  askLabel: "Pergunte sobre os times",
  placeholder: "Ex.: qual time entregou mais em setembro?",
  ask: "Perguntar",
  errEmpty: "Escreva uma pergunta ou escolha uma sugestão.",
  suggestionsLabel: "Sugestões",
  suggestions: [
    "Qual time teve o maior cycle time em outubro?",
    "Como evoluiu o throughput do time Mobile?",
    "Compare o tempo de revisão de PR entre os times",
    "Qual sprint entregou mais itens no total?",
  ],
  questionLabel: "Pergunta",
  noQuestion: "Nenhuma pergunta ainda",
  readLabel: "Como a pergunta foi lida",
  slots: { metric: "Métrica", teams: "Times", period: "Período", view: "Visão" },
  queryLabel: "Consulta gerada (Django ORM)",
  queryEmpty: "# a consulta aparece aqui",
  answerLabel: "Resposta",
  emptyAnswer: "Escolha uma sugestão ou escreva sua pergunta. A resposta vem com o gráfico e a consulta que a gerou.",
  running: "Executando a consulta…",
};
