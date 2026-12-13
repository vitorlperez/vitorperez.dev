import { cx } from "@/components/ui/cx";
import type { HerdrCasePage, HerdrFlowNodeId } from "@/content/site/types";

type Flow = HerdrCasePage["flow"];
type Tone = "plain" | "rejected" | "approved";

/**
 * CaseFlow (direcao-v5-case-herdr.md c.1): o mermaid do case redesenhado em HTML/CSS estático, sem
 * lib e sem animação. As 9 arestas vêm de `flow.edges` (rótulos do dicionário, nunca escritos aqui).
 * Grade de 7 colunas (nó · ligação · nó …) × 3 linhas: em cima o pedido (Você → Piloto → scout →
 * designer-ref), à direita a spec desce até Você, embaixo a volta (Você → builder ⇄ reviewer) e o
 * APROVADO sobe ao Piloto, que devolve o resultado a Você pela seta de baixo da ligação Você ⇄ Piloto
 * (coluna 2, linha 1).
 * "Você" aparece 2×: pedido e aprovação da spec, o ponto do case. Os vereditos usam as cores do
 * HerdrCase (alerta/várzea) e sempre têm texto. A <figure> leva só o diagrama (aria-hidden) e a
 * legenda; o <ol> com os mesmos passos fica fora dela e é a leitura. Abaixo de 768 px o diagrama some
 * e ficam a legenda e o <ol> (uma coluna, sem texto miúdo).
 */
export function CaseFlow({ flow }: { flow: Flow }) {
  const edge = (from: HerdrFlowNodeId, to: HerdrFlowNodeId) => {
    const e = flow.edges.find((x) => x.from === from && x.to === to);
    return e ? { label: e.label } : null;
  };
  // Os vereditos: o reviewer devolve achados ao builder (reprovação) ou o APROVADO ao piloto.
  const tone = (from: HerdrFlowNodeId, to: HerdrFlowNodeId): Tone =>
    from === "reviewer" ? (to === "builder" ? "rejected" : "approved") : "plain";

  const h = (from: HerdrFlowNodeId, to: HerdrFlowNodeId, dir: "l" | "r", className?: string) => {
    const e = edge(from, to);
    return e ? <Arrow label={e.label} dir={dir} tone={tone(from, to)} className={className} /> : null;
  };

  return (
    <>
      <figure className="mt-8">
        <div aria-hidden="true" className="case-flow hidden md:grid">
          <Node id="user" flow={flow} className="col-start-1 row-start-1" />
          <div className="col-start-2 row-start-1 flex flex-col justify-center gap-2">
            {h("user", "pilot", "r")}
            {h("pilot", "user", "l")}
          </div>
          <Node id="pilot" flow={flow} className="col-start-3 row-start-1" />
          {h("pilot", "scout", "r", "col-start-4 row-start-1 self-center")}
          <Node id="scout" flow={flow} className="col-start-5 row-start-1" />
          {h("scout", "designer", "r", "col-start-6 row-start-1 self-center")}
          <Node id="designer" flow={flow} className="col-start-7 row-start-1" />

          <VArrow edge={edge("reviewer", "pilot")} dir="up" tone="approved" className="col-start-3 row-start-2" />
          <VArrow edge={edge("designer", "user")} dir="down" tone="plain" className="col-start-7 row-start-2" />

          <Node id="reviewer" flow={flow} className="col-start-3 row-start-3" />
          <div className="col-start-4 row-start-3 flex flex-col justify-center gap-2">
            {h("builder", "reviewer", "l")}
            {h("reviewer", "builder", "r")}
          </div>
          <Node id="builder" flow={flow} className="col-start-5 row-start-3" />
          {h("user", "builder", "l", "col-start-6 row-start-3 self-center")}
          <Node id="user" flow={flow} className="col-start-7 row-start-3" />
        </div>

        <figcaption className="text-sm text-papel-400 md:mt-4">{flow.figureLabel}</figcaption>
      </figure>
      <ol className="case-steps mt-4">
        {flow.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </>
  );
}

function Node({ id, flow, className }: { id: HerdrFlowNodeId; flow: Flow; className?: string }) {
  const you = id === "user";
  return (
    <div
      className={cx(
        "flex min-h-14 items-center justify-center rounded-control border px-2 py-2 text-center text-sm leading-snug [overflow-wrap:anywhere]",
        you ? "border-papel-400 bg-rio-800 font-semibold text-papel-50" : "border-linha-700 bg-rio-900 text-papel-300",
        className,
      )}
    >
      {flow.nodes[id]}
    </div>
  );
}

const toneText: Record<Tone, string> = { plain: "text-papel-300", rejected: "text-alerta-300", approved: "text-varzea-300" };
const toneLine: Record<Tone, string> = { plain: "bg-controle-500", rejected: "bg-alerta-300", approved: "bg-varzea-300" };
const toneHead: Record<Tone, string> = { plain: "text-controle-500", rejected: "text-alerta-300", approved: "text-varzea-300" };

/** Ponta de seta (triângulo) que herda a cor do texto. */
function Head({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 8 8" className={cx("size-2 shrink-0", className)}>
      <path d="M0 0 L8 4 L0 8 Z" fill="currentColor" />
    </svg>
  );
}

function Arrow({ label, dir, tone, className }: { label?: string; dir: "l" | "r"; tone: Tone; className?: string }) {
  return (
    <div className={cx("flex flex-col items-stretch px-1.5", className)}>
      {label ? <span className={cx("text-center text-xs leading-tight", toneText[tone])}>{label}</span> : null}
      <span className={cx("mt-1 flex items-center", dir === "l" && "flex-row-reverse")}>
        <span className={cx("h-px flex-1", toneLine[tone])} />
        <Head className={cx(toneHead[tone], dir === "l" && "rotate-180")} />
      </span>
    </div>
  );
}

function VArrow({ edge, dir, tone, className }: { edge: { label?: string } | null; dir: "up" | "down"; tone: Tone; className?: string }) {
  if (!edge) return null;
  return (
    <div className={cx("flex min-h-16 items-stretch justify-center gap-2 py-1.5", className)}>
      <span className={cx("flex flex-col items-center", dir === "up" && "flex-col-reverse")}>
        <span className={cx("w-px flex-1", toneLine[tone])} />
        <Head className={cx(toneHead[tone], dir === "down" ? "rotate-90" : "-rotate-90")} />
      </span>
      {edge.label ? <span className={cx("self-center text-xs leading-tight", toneText[tone])}>{edge.label}</span> : null}
    </div>
  );
}
