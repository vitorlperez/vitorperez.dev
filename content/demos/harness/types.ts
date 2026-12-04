// Tipos da demo "Bastidores" (direcao-ia-curiosidades.md §3). Dados reais: git log + docs/pesquisa/qa/.

export type LaneId = "e1" | "e2" | "e3" | "e4" | "e5" | "e6" | "e7" | "e8" | "e9" | "e10";
export type Verdict = "aprovado" | "aprovado-ressalvas" | "reprovado" | "achados";
export type ReviewKind = "codigo" | "visual" | "fatos" | "conferencia";

export type HarnessEvent =
  | { kind: "commit"; lane: LaneId; hash: string; type: "feat" | "fix"; at: string /* ISO do git log */ }
  | {
      kind: "review";
      lane: LaneId;
      review: ReviewKind;
      round: number;
      verdict: Verdict;
      source: `${string}.md:${number}` /* relativo a docs/pesquisa/qa/ */;
    };

export type HarnessCopy = {
  lanes: Record<LaneId, string>; // nome curto
  commitSubjects: Record<string, string>; // hash → assunto curto (≤ 70 caracteres)
  reasons: Record<string, string>; // source → motivo (só REPROVADO / ressalva / achados)
  ui: {
    title: string;
    realRecord: string;
    play: string;
    stop: string;
    reset: string;
    lanesLabel: string;
    summary: string /* com {lanes} {commits} {feat} {fix} {reviews} {rejected} */;
    verdict: Record<Verdict, string>;
    review: Record<ReviewKind, string>;
    replayDone: string /* com {events} */;
    caption: string[];
    /** Acréscimos da E10d (anúncio e rótulos acessíveis; sem fato novo). */
    laneAnnounce: string /* com {lane} {events} {rejected} */;
    rejectedCount: { zero: string; one: string; other: string /* com {n} */ };
    round: string /* com {round} */;
    trailLabel: string /* com {lane} */;
    sourceLabel: string;
  };
};
