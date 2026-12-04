import type { HarnessEvent, LaneId } from "./types";

/*
 * Registro real deste site, copiado da tabela de eventos de direcao-ia-curiosidades.md §3, sem
 * acréscimo. Commits: `git log` até 09c1dea (hash e data exatos). Revisões: arquivo:linha em
 * docs/pesquisa/qa/. Ordem: esteira E1 → E10 e, dentro dela, a ordem da tabela.
 */

/**
 * URL base do repositório público (ex.: "https://github.com/<dono>/<repo>"). Ponto único: enquanto
 * for null, os hashes ficam como texto; preenchida, cada hash vira link para `<url>/commit/<hash>`.
 */
export const REPO_URL: string | null = null;

export const LANES: readonly LaneId[] = ["e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10"];

/** Esteira mostrada ao abrir e ao reiniciar (o hero foi reprovado duas vezes). */
export const DEFAULT_LANE: LaneId = "e4";

export const events: readonly HarnessEvent[] = [
  // E1 Scaffold
  { kind: "commit", lane: "e1", hash: "7385244", type: "feat", at: "2026-12-03T22:33:36-04:00" },
  { kind: "review", lane: "e1", review: "codigo", round: 1, verdict: "reprovado", source: "e1-codigo.md:5" },
  { kind: "commit", lane: "e1", hash: "ce4c343", type: "fix", at: "2026-12-03T22:49:45-04:00" },
  { kind: "review", lane: "e1", review: "codigo", round: 2, verdict: "aprovado", source: "e1-codigo-r2.md:5" },
  { kind: "review", lane: "e1", review: "visual", round: 1, verdict: "aprovado", source: "e1-visual.md:5" },
  // E2 Conteúdo
  { kind: "commit", lane: "e2", hash: "9e5f2cf", type: "feat", at: "2026-12-03T22:55:01-04:00" },
  { kind: "review", lane: "e2", review: "fatos", round: 1, verdict: "reprovado", source: "e2-fatos-r1.md:5" },
  { kind: "commit", lane: "e2", hash: "dafc474", type: "fix", at: "2026-12-03T22:57:51-04:00" },
  { kind: "commit", lane: "e2", hash: "2f69eec", type: "fix", at: "2026-12-03T22:57:54-04:00" },
  { kind: "review", lane: "e2", review: "fatos", round: 2, verdict: "aprovado", source: "e2-fatos-r2.md:5" },
  { kind: "commit", lane: "e2", hash: "5785037", type: "fix", at: "2026-12-03T23:18:33-04:00" },
  { kind: "commit", lane: "e2", hash: "943ce56", type: "fix", at: "2026-12-03T23:41:37-04:00" },
  { kind: "commit", lane: "e2", hash: "fa52b42", type: "feat", at: "2026-12-04T00:46:51-04:00" },
  // E3 Shell
  { kind: "commit", lane: "e3", hash: "0bb2537", type: "feat", at: "2026-12-03T22:58:32-04:00" },
  { kind: "review", lane: "e3", review: "codigo", round: 1, verdict: "aprovado", source: "e3-codigo-r1.md:7" },
  { kind: "review", lane: "e3", review: "visual", round: 1, verdict: "aprovado", source: "e3-visual-r1.md:5" },
  { kind: "commit", lane: "e3", hash: "0527dfd", type: "fix", at: "2026-12-03T23:08:19-04:00" },
  // E4 Hero
  { kind: "commit", lane: "e4", hash: "d0f2201", type: "feat", at: "2026-12-03T23:06:37-04:00" },
  { kind: "review", lane: "e4", review: "codigo", round: 1, verdict: "reprovado", source: "e4-codigo-r1.md:7" },
  { kind: "review", lane: "e4", review: "visual", round: 1, verdict: "reprovado", source: "e4-visual-r1.md:7" },
  { kind: "commit", lane: "e4", hash: "9246ef7", type: "fix", at: "2026-12-03T23:24:47-04:00" },
  { kind: "review", lane: "e4", review: "conferencia", round: 2, verdict: "aprovado", source: "e4-hero-r2.md:7" },
  // E5 Arquivio
  { kind: "commit", lane: "e5", hash: "828111c", type: "feat", at: "2026-12-03T23:26:28-04:00" },
  { kind: "review", lane: "e5", review: "visual", round: 1, verdict: "reprovado", source: "e5-visual-r1.md:5" },
  { kind: "commit", lane: "e5", hash: "8f84e96", type: "fix", at: "2026-12-03T23:47:30-04:00" },
  { kind: "review", lane: "e5", review: "codigo", round: 1, verdict: "aprovado-ressalvas", source: "e5-codigo-r1.md:7" },
  { kind: "commit", lane: "e5", hash: "8561408", type: "fix", at: "2026-12-03T23:54:36-04:00" },
  { kind: "review", lane: "e5", review: "conferencia", round: 3, verdict: "aprovado", source: "e5-r3-conferencia.md:5" },
  // E6 Experiência
  { kind: "commit", lane: "e6", hash: "009e105", type: "feat", at: "2026-12-03T23:47:03-04:00" },
  { kind: "review", lane: "e6", review: "visual", round: 1, verdict: "reprovado", source: "e6-visual-r1.md:5" },
  { kind: "commit", lane: "e6", hash: "0dbb452", type: "fix", at: "2026-12-04T00:06:41-04:00" },
  { kind: "review", lane: "e6", review: "codigo", round: 1, verdict: "aprovado", source: "e6-codigo-r1.md:5" },
  { kind: "commit", lane: "e6", hash: "6f29f0f", type: "fix", at: "2026-12-04T00:17:06-04:00" },
  { kind: "commit", lane: "e6", hash: "d84d119", type: "fix", at: "2026-12-04T00:30:50-04:00" },
  // E7 Estoca
  { kind: "commit", lane: "e7", hash: "7942e3f", type: "feat", at: "2026-12-04T00:17:10-04:00" },
  { kind: "review", lane: "e7", review: "visual", round: 1, verdict: "aprovado-ressalvas", source: "e7-revisao-r1.md:5" },
  { kind: "commit", lane: "e7", hash: "eeb7b02", type: "fix", at: "2026-12-04T00:33:49-04:00" },
  // E8 Allstacks
  { kind: "commit", lane: "e8", hash: "fa40b5f", type: "feat", at: "2026-12-04T00:28:14-04:00" },
  { kind: "review", lane: "e8", review: "visual", round: 1, verdict: "reprovado", source: "e8-revisao-r1.md:5" },
  { kind: "commit", lane: "e8", hash: "60ad2c7", type: "fix", at: "2026-12-04T00:41:31-04:00" },
  { kind: "review", lane: "e8", review: "conferencia", round: 2, verdict: "aprovado", source: "e8-r2-conferencia.md:5" },
  // E9 Cloudiabot (o veredito da r1 não consta em qa/: ACHADOS, nunca REPROVADO)
  { kind: "commit", lane: "e9", hash: "30734aa", type: "feat", at: "2026-12-04T01:33:04-04:00" },
  { kind: "review", lane: "e9", review: "codigo", round: 1, verdict: "achados", source: "e9-codigo.md:8" },
  { kind: "review", lane: "e9", review: "visual", round: 1, verdict: "achados", source: "e9-visual.md:10" },
  { kind: "commit", lane: "e9", hash: "8a8fc72", type: "fix", at: "2026-12-04T01:50:04-04:00" },
  { kind: "review", lane: "e9", review: "codigo", round: 2, verdict: "aprovado", source: "e9-codigo.md:5" },
  { kind: "review", lane: "e9", review: "visual", round: 2, verdict: "aprovado", source: "e9-visual.md:5" },
  // E10 Projetos + Contato
  { kind: "commit", lane: "e10", hash: "09c1dea", type: "feat", at: "2026-12-04T02:05:58-04:00" },
  { kind: "review", lane: "e10", review: "codigo", round: 1, verdict: "aprovado", source: "e10-codigo-r1.md:5" },
  { kind: "review", lane: "e10", review: "visual", round: 1, verdict: "aprovado", source: "e10-visual-r1.md:5" },
];
