import type { AllstacksUi } from "./types";

// Window strings (shipped in First Load: they draw the static replica). Answers live in ./en.ts.

export const ui: AllstacksUi = {
  title: "Engineering metrics in natural language",
  caption:
    "A teaching rebuild of the idea Vitor works on in the Allstacks AI team, with Django and LangChain: the question becomes a database query, and the result comes back as a sentence and a chart. There is no language model here: the question is read locally and answers about 3 made-up teams over 6 sprints.",
  disclaimer: "Made-up teams, sprints and numbers. They don't represent Allstacks customers or data.",
  askLabel: "Ask about the teams",
  placeholder: "E.g. which team shipped the most in September?",
  ask: "Ask",
  errEmpty: "Type a question or pick a suggestion.",
  suggestionsLabel: "Suggestions",
  suggestions: [
    "Which team had the highest cycle time in October?",
    "How did the Mobile team's throughput evolve?",
    "Compare PR review time across teams",
    "Which sprint delivered the most items overall?",
  ],
  questionLabel: "Question",
  noQuestion: "No question yet",
  readLabel: "How the question was read",
  slots: { metric: "Metric", teams: "Teams", period: "Period", view: "View" },
  queryLabel: "Generated query (Django ORM)",
  queryEmpty: "# the query shows up here",
  answerLabel: "Answer",
  emptyAnswer: "Pick a suggestion or type your question. The answer comes with the chart and the query behind it.",
  running: "Running the query…",
};
