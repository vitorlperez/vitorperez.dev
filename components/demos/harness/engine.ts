import { events as ALL, LANES } from "@/content/demos/harness/events";
import type { HarnessEvent, LaneId, Verdict } from "@/content/demos/harness/types";

/*
 * Motor puro da demo "Bastidores": tudo o que a demo e a seção mostram como número sai daqui,
 * calculado de content/demos/harness/events.ts (nunca escrito à mão).
 */

export type Summary = {
  lanes: number;
  commits: number;
  feat: number;
  fix: number;
  reviews: number;
  rejected: number;
  approved: number;
  withNotes: number;
  findings: number;
};

export function summarize(list: readonly HarnessEvent[] = ALL): Summary {
  const s: Summary = { lanes: 0, commits: 0, feat: 0, fix: 0, reviews: 0, rejected: 0, approved: 0, withNotes: 0, findings: 0 };
  const lanes = new Set<LaneId>();
  for (const e of list) {
    lanes.add(e.lane);
    if (e.kind === "commit") {
      s.commits++;
      s[e.type]++;
    } else {
      s.reviews++;
      if (e.verdict === "reprovado") s.rejected++;
      else if (e.verdict === "aprovado") s.approved++;
      else if (e.verdict === "aprovado-ressalvas") s.withNotes++;
      else s.findings++;
    }
  }
  s.lanes = lanes.size;
  return s;
}

/** Quantas revisões REPROVARAM (o {rejected} do lead da seção, preenchido no servidor). */
export function rejectedCount(): number {
  return summarize().rejected;
}

export function laneEvents(lane: LaneId, list: readonly HarnessEvent[] = ALL): HarnessEvent[] {
  return list.filter((e) => e.lane === lane);
}

/** Vereditos das revisões da esteira, em ordem (os pips da aba). */
export function pips(lane: LaneId, list: readonly HarnessEvent[] = ALL): Verdict[] {
  return laneEvents(lane, list).flatMap((e) => (e.kind === "review" ? [e.verdict] : []));
}

export function laneRejected(lane: LaneId, list: readonly HarnessEvent[] = ALL): number {
  return pips(lane, list).filter((v) => v === "reprovado").length;
}

/** Hash do commit mais recente do registro (o "até 09c1dea" do cabeçalho). */
export function headCommit(list: readonly HarnessEvent[] = ALL): string {
  let head: { hash: string; t: number } | null = null;
  for (const e of list) {
    if (e.kind !== "commit") continue;
    const t = Date.parse(e.at);
    if (!head || t > head.t) head = { hash: e.hash, t };
  }
  return head?.hash ?? "";
}

/** Chave estável do evento: hash do commit ou arquivo:linha da revisão. */
export function eventKey(e: HarnessEvent): string {
  return e.kind === "commit" ? e.hash : e.source;
}

/** Linha de 20px (leading-5) que cada evento ocupa na trilha: altura fixa por tipo, sem medir. */
export function rowLines(e: HarnessEvent, reasons: Record<string, string>): 1 | 2 | 4 {
  if (e.kind === "commit") return 1;
  return reasons[e.source] ? 4 : 2;
}

/**
 * Altura reservada da trilha, em rem: o pior caso entre as esteiras, com `lineRem` por linha de texto
 * e `padRem` por evento (padding + borda). Assim nenhuma troca de esteira muda a altura da janela.
 */
export function trailRem(reasons: Record<string, string>, lineRem: number, padRem: number, list: readonly HarnessEvent[] = ALL) {
  let worst = 0;
  for (const lane of LANES) {
    const evs = laneEvents(lane, list);
    worst = Math.max(worst, evs.reduce((n, e) => n + rowLines(e, reasons) * lineRem + padRem, 0));
  }
  return worst;
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export { LANES };
