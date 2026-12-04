/**
 * Motor da demo Allstacks (§6.3): sem React, sem DOM — testado em engine.test.mjs.
 * Simula o caminho "pergunta em linguagem natural → consulta → dado" sem modelo de linguagem:
 * 1. `parse` lê a pergunta com um vocabulário fixo (métrica, times, mês, ordem) e monta um plano;
 * 2. `queryFor` escreve a consulta Django ORM equivalente ao plano;
 * 3. `run` executa o plano sobre o dataset fictício;
 * 4. `answer` junta tudo no modelo que a tela desenha (frase, leitura, consulta, gráfico).
 * Pergunta fora do repertório vira plano "unknown" / "out_of_range" e recebe resposta honesta.
 */
import type {
  AllstacksCopy,
  Dataset,
  Lexicon,
  MetricId,
  TeamId,
  ViewKind,
} from "@/content/demos/allstacks/types";

export type Dir = "max" | "min";

export type Plan =
  | { kind: "empty" }
  | { kind: "unknown" }
  | { kind: "out_of_range"; month: number }
  /** `teams` vazio = todos os times. */
  | { kind: "rank"; metric: MetricId; teams: TeamId[]; month: number | null; dir: Dir }
  | { kind: "trend"; metric: MetricId; team: TeamId; month: number | null }
  | { kind: "by_sprint"; metric: MetricId; month: number | null; dir: Dir };

export type ChartPlan = Extract<Plan, { kind: ViewKind }>;

/** Limite do campo (e do que o motor lê). */
export const MAX_QUESTION = 140;

// ---------------------------------------------------------------------------------------------
// 1. Leitura da pergunta

/** Minúsculas, sem acento, só letras/dígitos separados por espaço. */
export function tokenize(text: string): string[] {
  return text
    .slice(0, MAX_QUESTION)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

type Pattern<T> = { id: T; words: string[] };

function compile<T>(entries: readonly (readonly [T, readonly string[]])[]): Pattern<T>[] {
  const out: Pattern<T>[] = [];
  for (const [id, list] of entries) {
    for (const e of list) out.push({ id, words: e.toLowerCase().split(/\s+/).filter(Boolean) });
  }
  // Frases mais longas primeiro: "tempo de revisao de pr" vence "pr".
  return out.sort((a, b) => b.words.length - a.words.length);
}

function wordMatches(pattern: string, token: string): boolean {
  return pattern.endsWith("*") ? token.startsWith(pattern.slice(0, -1)) : token === pattern;
}

/**
 * Varre os tokens da esquerda para a direita e devolve os ids encontrados, na ordem do texto.
 * Tokens consumidos ficam marcados em `used` e não casam de novo (ex.: o "time" de "cycle time"
 * não conta como "time" = equipe).
 */
function scan<T>(tokens: string[], used: boolean[], patterns: Pattern<T>[]): T[] {
  const found: T[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue;
    for (const p of patterns) {
      const n = p.words.length;
      if (i + n > tokens.length) continue;
      let ok = true;
      for (let j = 0; j < n; j++) {
        if (used[i + j] || !wordMatches(at(p.words, j), at(tokens, i + j))) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      for (let j = 0; j < n; j++) used[i + j] = true;
      found.push(p.id);
      i += n - 1;
      break;
    }
  }
  return found;
}

const entries = <K extends string>(r: Record<K, readonly string[]>) =>
  Object.entries(r) as [K, readonly string[]][];

/** Métricas em que "maior" é melhor; nas outras (tempos), "melhor" = menor. */
const HIGHER_IS_BETTER: Record<MetricId, boolean> = { cycle: false, throughput: true, review: false };

export function parse(question: string, lex: Lexicon, data: Dataset): Plan {
  const tokens = tokenize(question);
  if (tokens.length === 0) return { kind: "empty" };
  const used = tokens.map(() => false);
  const flag = (list: readonly string[]) => scan(tokens, used, compile([[true, list]])).length > 0;

  const metrics = scan(tokens, used, compile(entries(lex.metrics)));
  const months = scan(
    tokens,
    used,
    compile(lex.months.map((names, i) => [i + 1, names] as const)),
  );
  const teamsFound = scan(tokens, used, compile(entries(lex.teams)));
  const hasMin = flag(lex.min);
  const hasWorst = flag(lex.worst);
  const hasBest = flag(lex.best);
  const hasSprint = flag(lex.sprint);
  const hasTeamWord = flag(lex.team);

  const month = months[0] ?? null;
  const known = new Set(data.sprints.map((s) => s.month));
  if (month !== null && !known.has(month)) return { kind: "out_of_range", month };

  const metric = metrics[0];
  if (!metric) return { kind: "unknown" };

  let dir: Dir = "max";
  if (hasMin) dir = "min";
  else if (hasBest) dir = HIGHER_IS_BETTER[metric] ? "max" : "min";
  else if (hasWorst) dir = HIGHER_IS_BETTER[metric] ? "min" : "max";

  // Times na ordem do dataset, sem repetição.
  const teams = data.teams.filter((t) => teamsFound.includes(t));
  if (teams.length === 1) return { kind: "trend", metric, team: at(teams, 0), month };
  if (teams.length >= 2) {
    return { kind: "rank", metric, teams: teams.length === data.teams.length ? [] : teams, month, dir };
  }
  if (hasSprint && !hasTeamWord) return { kind: "by_sprint", metric, month, dir };
  return { kind: "rank", metric, teams: [], month, dir };
}

// ---------------------------------------------------------------------------------------------
// 2. Consulta gerada (ilustrativa, escrita do zero: não é código do empregador)

const FIELD: Record<MetricId, string> = {
  cycle: "cycle_time_days",
  throughput: "throughput",
  review: "pr_review_hours",
};

/** Soma para contagem de itens; média para tempos. */
const aggName = (m: MetricId) => (m === "throughput" ? "Sum" : "Avg");

export function queryFor(plan: ChartPlan): string[] {
  const lines = ["SprintMetric.objects"];
  if (plan.kind === "trend") lines.push(`  .filter(team__slug="${plan.team}")`);
  if (plan.kind === "rank" && plan.teams.length > 0) {
    lines.push(`  .filter(team__slug__in=[${plan.teams.map((t) => `"${t}"`).join(", ")}])`);
  }
  if (plan.month !== null) lines.push(`  .filter(start__month=${plan.month})`);
  const field = FIELD[plan.metric];
  if (plan.kind === "trend") {
    lines.push(`  .order_by("number")`, `  .values("number", "${field}")`);
  } else {
    const by = plan.kind === "rank" ? "team__name" : "number";
    lines.push(`  .values("${by}")`, `  .annotate(value=${aggName(plan.metric)}("${field}"))`);
    lines.push(plan.kind === "rank" ? `  .order_by("-value")` : `  .order_by("number")`);
  }
  return lines;
}

// ---------------------------------------------------------------------------------------------
// 3. Execução sobre o dataset

export type Point = { key: string; value: number };
export type RunResult = {
  points: Point[];
  /** Índice do ponto que responde à pergunta (topo do ranking / sprint vencedora / pico). */
  top: number;
  /** Índice do extremo oposto (ranking e por sprint) ou do primeiro ponto (evolução). */
  other: number;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Leitura por índice já garantido pelo laço (o tsconfig usa noUncheckedIndexedAccess). */
const at = <T,>(list: readonly T[], i: number): T => list[i] as T;

function aggregate(metric: MetricId, values: number[]): number {
  const sum = values.reduce((a, b) => a + b, 0);
  return metric === "throughput" ? sum : round1(sum / values.length);
}

function argBy(points: Point[], dir: Dir): number {
  let best = 0;
  for (let i = 1; i < points.length; i++) {
    const v = at(points, i).value;
    const b = at(points, best).value;
    if (dir === "max" ? v > b : v < b) best = i;
  }
  return best;
}

export function run(plan: ChartPlan, data: Dataset): RunResult {
  const idx = data.sprints.map((s, i) => (plan.month === null || s.month === plan.month ? i : -1)).filter((i) => i >= 0);
  const label = (i: number) => at(data.sprints, i).label;
  const series = data.values[plan.metric];

  if (plan.kind === "trend") {
    const points = idx.map((i) => ({ key: label(i), value: at(series[plan.team], i) }));
    return { points, top: argBy(points, "max"), other: 0 };
  }
  if (plan.kind === "by_sprint") {
    const points = idx.map((i) => ({
      key: label(i),
      value: aggregate(plan.metric, data.teams.map((t) => at(series[t], i))),
    }));
    return { points, top: argBy(points, plan.dir), other: argBy(points, plan.dir === "max" ? "min" : "max") };
  }
  const teams = plan.teams.length > 0 ? plan.teams : data.teams;
  // Ranking: do maior para o menor (estável), como o order_by("-value") da consulta.
  const points = teams
    .map((t) => ({ key: t, value: aggregate(plan.metric, idx.map((i) => at(series[t], i))) }))
    .sort((a, b) => b.value - a.value);
  const last = points.length - 1;
  return plan.dir === "max" ? { points, top: 0, other: last } : { points, top: last, other: 0 };
}

// ---------------------------------------------------------------------------------------------
// 4. Escala do eixo Y

/** Topo "redondo" do eixo e 4–5 marcas (passos 1, 2, 2.5, 5 × 10ⁿ). */
export function niceScale(max: number, target = 4): { top: number; ticks: number[] } {
  if (!(max > 0)) return { top: 1, ticks: [0, 1] };
  const raw = max / target;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
  const top = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return { top: Math.round(top * 1e6) / 1e6, ticks };
}

// ---------------------------------------------------------------------------------------------
// 5. Modelo da resposta (o que a tela desenha)

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export type ChartModel = {
  type: "bar" | "line";
  title: string;
  /** Cabeçalhos da tabela alternativa (sr-only). */
  categoryHeader: string;
  valueHeader: string;
  points: { label: string; value: number; display: string }[];
  top: number;
  scale: { top: number; ticks: { value: number; display: string }[] };
};

export type AnswerModel =
  | {
      kind: "chart";
      question: string;
      read: { metric: string; teams: string; period: string; view: string };
      sentence: string;
      query: string[];
      chart: ChartModel;
    }
  /** Fora do repertório: frase honesta + sugestões (desenhadas pela tela). */
  | { kind: "help"; question: string; sentence: string };

export function answer(question: string, data: Dataset, lex: Lexicon, copy: AllstacksCopy): AnswerModel | null {
  const plan = parse(question, lex, data);
  const q = question.trim().slice(0, MAX_QUESTION);
  if (plan.kind === "empty") return null;
  if (plan.kind === "unknown") return { kind: "help", question: q, sentence: copy.unknown };
  if (plan.kind === "out_of_range") {
    return { kind: "help", question: q, sentence: fill(copy.outOfRange, { month: at(copy.months, plan.month - 1) }) };
  }

  const res = run(plan, data);
  const m = copy.metrics[plan.metric];
  const decimals = plan.metric === "throughput" ? 0 : 1;
  const num = new Intl.NumberFormat(copy.locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const tick = new Intl.NumberFormat(copy.locale, { maximumFractionDigits: 1 });
  const withUnit = (v: number) => fill(m.unit, { v: num.format(v) });
  const label = (key: string) => (plan.kind === "rank" ? copy.teams[key as TeamId] : key);

  const period = plan.month === null ? copy.periodAll : fill(copy.periodMonth, { month: at(copy.months, plan.month - 1) });
  const periodShort = plan.month === null ? copy.periodAllShort : at(copy.months, plan.month - 1);
  const list = (ts: readonly TeamId[]) => ts.map((t) => copy.teams[t]).join(copy.and);
  const teams =
    plan.kind === "trend" ? copy.teams[plan.team] : plan.kind === "rank" && plan.teams.length > 0 ? list(plan.teams) : copy.teamsAll;

  const p = res.points;
  let sentence: string;
  if (plan.kind === "trend") {
    const first = at(p, 0);
    const last = at(p, p.length - 1);
    const peak = at(p, res.top);
    const delta = new Intl.NumberFormat(copy.locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" }).format(
      (last.value - first.value) / first.value,
    );
    sentence = fill(copy.sentence.trend, {
      metric: m.trend,
      team: copy.teams[plan.team],
      period,
      first: withUnit(first.value),
      firstLabel: first.key,
      last: withUnit(last.value),
      lastLabel: last.key,
      delta,
      peakLabel: peak.key,
      peak: withUnit(peak.value),
    });
  } else {
    const top = at(p, res.top);
    const other = at(p, res.other);
    sentence = fill(copy.sentence[plan.kind][plan.dir], {
      metric: m.name,
      period,
      top: label(top.key),
      topValue: withUnit(top.value),
      other: label(other.key),
      otherValue: withUnit(other.value),
    });
  }

  const scale = niceScale(Math.max(...p.map((x) => x.value)));
  return {
    kind: "chart",
    question: q,
    read: { metric: m.name, teams, period: periodShort, view: copy.views[plan.kind] },
    sentence,
    query: queryFor(plan),
    chart: {
      type: plan.kind === "trend" ? "line" : "bar",
      title: fill(copy.chartTitle[plan.kind], { axis: m.axis, period, team: teams }),
      categoryHeader: plan.kind === "rank" ? copy.table.team : copy.table.sprint,
      valueHeader: m.axis,
      points: p.map((x) => ({ label: label(x.key), value: x.value, display: num.format(x.value) })),
      top: res.top,
      scale: { top: scale.top, ticks: scale.ticks.map((v) => ({ value: v, display: tick.format(v) })) },
    },
  };
}
