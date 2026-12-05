import type { CSSProperties } from "react";
import { cx } from "@/components/ui/cx";
import type { SiteDict } from "@/content/site/types";
import { FlowControls } from "./FlowControls";
import type { WorkflowStrings } from "./strings";
import "./flow-film.css";

/**
 * Diagrama tipo vídeo (direcao-v3-herdr.md §1). Server component: o SVG e os 7 capítulos são HTML
 * do servidor; o "vídeo" é um único relógio CSS (--flow-t, 0 → 16 s, flow-film.css) do qual cada
 * peça deriva o próprio estado. Sem movimento (reduced-motion, sem JS, failsafe) fica o quadro final:
 * tudo aceso, laço "reprovou: volta" e "aprovou" visíveis e os capítulos em lista. A única ilha é
 * FlowControls (Pausar/Repetir). O SVG é aria-hidden: o texto alternativo é a própria <ol>.
 *
 * Linha do tempo (§1.2), em segundos: 0 pedido · 2 piloto · 4 agentes · 6 revisão (✗ em 7) ·
 * 7,5 volta (arco 900 ms, agentes reacendem em 8,4) · 10,5 aprovação (✓) · 12 entrega · 14–16 pausa,
 * esmaecendo nos últimos 400 ms até o t = 0.
 */

type Flow = SiteDict["workflow"]["flow"];
/** Índice de um dos 7 capítulos (flow.steps e CHAPTERS são tuplas de 7). */
type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;
type Seven<T> = readonly [T, T, T, T, T, T, T];

/** Variáveis do relógio por peça: --s (início, s), --d (duração), --k (índice do agente). */
const t = (vars: Record<string, number>) =>
  Object.fromEntries(Object.entries(vars).map(([k, v]) => [`--${k}`, v])) as CSSProperties;

/** Início e fim (s) de cada capítulo; o 7º inclui a pausa. */
const CHAPTERS: Seven<[number, number]> = [
  [-1, 2],
  [2, 4],
  [4, 6],
  [6, 7.5],
  [7.5, 10.5],
  [10.5, 12],
  [12, 99],
];
/** Segmentos da barra de tempo: o 7º enche até 15,6 s (antes do esmaecer). */
const SEGMENTS: Seven<[number, number]> = [[0, 2], [2, 4], [4, 6], [6, 7.5], [7.5, 10.5], [10.5, 12], [12, 15.6]];

const AGENT_START = 4.6;

function Node({
  x,
  y,
  w,
  h,
  lines,
  s,
  tone = "lane",
  kind,
  k = 0,
  size = 14,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
  s: number;
  tone?: "lane" | "pilot";
  kind?: "agent" | "review";
  k?: number;
  size?: number;
}) {
  const cx0 = x + w / 2;
  const agent = kind === "agent";
  // Linha base do texto: centrado (agente sobe 2 px para dar lugar à barra de trabalho).
  const y0 = y + h / 2 + size * 0.35 - (lines.length - 1) * 9 - (agent ? 2 : 0);
  return (
    <g className={cx("ff-node", tone === "pilot" && "ff-node--pilot", kind && `ff-node--${kind}`)} style={t({ s, k })}>
      <rect x={x} y={y} width={w} height={h} rx={7} strokeWidth={1.25} className="ff-box" />
      {agent ? (
        <>
          <rect x={x + 10} y={y + h - 7} width={w - 20} height={2} rx={1} className="ff-track" />
          <rect x={x + 10} y={y + h - 7} width={w - 20} height={2} rx={1} className="ff-work" />
        </>
      ) : null}
      <text x={cx0} y={y0} textAnchor="middle" fontSize={size} className="ff-label">
        {lines.map((l, i) => (
          <tspan key={l} x={cx0} dy={i ? 18 : 0}>
            {l}
          </tspan>
        ))}
      </text>
    </g>
  );
}

type Dir = "r" | "d" | "u" | "l";
const TIP: Record<Dir, (x: number, y: number) => string> = {
  r: (x, y) => `M${x - 7} ${y - 4}L${x} ${y}L${x - 7} ${y + 4}Z`,
  l: (x, y) => `M${x + 7} ${y - 4}L${x} ${y}L${x + 7} ${y + 4}Z`,
  d: (x, y) => `M${x - 4} ${y - 7}L${x} ${y}L${x + 4} ${y - 7}Z`,
  u: (x, y) => `M${x - 4} ${y + 7}L${x} ${y}L${x + 4} ${y + 7}Z`,
};

/** Traço que se desenha (pathLength 1) + ponta de seta que aparece no fim. */
function Wire({ d, s, dur, tip, ok = false }: { d: string; s: number; dur: number; tip?: [number, number, Dir]; ok?: boolean }) {
  const tone = ok ? "ff-wire--ok" : undefined;
  return (
    <>
      <path d={d} pathLength={1} strokeWidth={1.25} className={cx("ff-wire ff-draw", tone)} style={t({ s, d: dur })} />
      {tip ? <path d={TIP[tip[2]](tip[0], tip[1])} className={cx("ff-tip ff-show", tone)} style={t({ s: s + dur * 0.85 })} /> : null}
    </>
  );
}

/**
 * O arco de volta é tracejado: o traço visível usa uma máscara que se desenha. Ele termina no
 * contorno do grupo dos 3 agentes (`group`, tracejado, aparece com a ponta): a tarefa volta para
 * todos, não só para o agente mais perto. `box` = viewBox do SVG, para a máscara cobrir tudo.
 */
function BackArc({ id, d, s, dur, tip, group, box }: {
  id: string; d: string; s: number; dur: number; tip: [number, number, Dir];
  group: { x: number; y: number; w: number; h: number }; box: [number, number, number, number];
}) {
  const shown = s + dur * 0.85;
  return (
    <>
      <rect x={group.x} y={group.y} width={group.w} height={group.h} rx={10} strokeWidth={1} strokeDasharray="4 3" className="ff-group ff-show" style={t({ s: shown })} />
      <mask id={id} maskUnits="userSpaceOnUse" x={box[0]} y={box[1]} width={box[2]} height={box[3]}>
        <path d={d} pathLength={1} strokeWidth={6} className="ff-mask ff-draw" style={t({ s, d: dur })} />
      </mask>
      <path d={d} strokeWidth={1.5} strokeDasharray="4 3" className="ff-wire ff-wire--back" mask={`url(#${id})`} />
      <path d={TIP[tip[2]](tip[0], tip[1])} className="ff-tip ff-wire--back ff-show" style={t({ s: shown })} />
    </>
  );
}

function Verdict({ x, y, label, s, anchor = "middle", tone }: { x: number; y: number; label: string; s: number; anchor?: "middle" | "end" | "start"; tone: "back" | "ok" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={13} className={cx("ff-verdict ff-show ff-pop", `ff-verdict--${tone}`)} style={t({ s })}>
      {label}
    </text>
  );
}

/** md+ (≥ 768): horizontal, viewBox 704 = 44rem (1:1); começa em y 40 (acima dos agentes não há nada). */
function Wide({ n }: { n: Flow["nodes"] }) {
  const ys = [48, 88, 128];
  return (
    <svg viewBox="0 40 704 196" aria-hidden="true" focusable="false" className="ff-svg ff-svg--wide font-sans">
      <Wire d="M96 104H133" s={2} dur={0.6} tip={[134, 104, "r"]} />
      {ys.map((y, k) => {
        const c = y + 16;
        return (
          <g key={y}>
            <Wire d={c === 104 ? "M232 104H273" : `M232 104C254 104 252 ${c} 273 ${c}`} s={4 + k * 0.07} dur={0.6} tip={[274, c, "r"]} />
            <Wire d={c === 104 ? "M388 104H429" : `M388 ${c}C410 ${c} 408 104 429 104`} s={6} dur={0.5} />
          </g>
        );
      })}
      <path d={TIP.r(430, 104)} className="ff-tip ff-show" style={t({ s: 6.45 })} />
      <BackArc
        id="ff-w-arc"
        d="M484 124C484 214 332 214 332 174"
        s={7.5}
        dur={0.9}
        tip={[332, 168, "u"]}
        group={{ x: 268, y: 42, w: 128, h: 126 }}
        box={[0, 40, 704, 196]}
      />
      <Verdict x={408} y={226} label={n.rejected} s={7} tone="back" />
      <Wire d="M536 104H597" s={11} dur={0.5} tip={[598, 104, "r"]} ok />
      <Verdict x={567} y={66} label={n.approved} s={10.6} tone="ok" />

      <Node x={0} y={84} w={96} h={40} lines={[n.request]} s={0} tone="pilot" />
      <Node x={136} y={84} w={96} h={40} lines={[n.pilot]} s={2.5} tone="pilot" />
      {ys.map((y, k) => (
        <Node key={y} x={276} y={y} w={112} h={32} lines={[n.agents[k] ?? ""]} s={AGENT_START} kind="agent" k={k} size={13} />
      ))}
      <Node x={432} y={84} w={104} h={40} lines={[n.review]} s={6.4} kind="review" />
      <Node x={600} y={76} w={104} h={56} lines={n.delivery} s={12} tone="pilot" />
    </svg>
  );
}

/** < 768: vertical, viewBox 340, até 22rem (em telas < 22rem avança sobre a margem: rótulo ≥ 12 px em 320); o laço de volta pela direita. */
function Tall({ n }: { n: Flow["nodes"] }) {
  const xs = [22, 102, 182];
  return (
    <svg viewBox="0 0 340 390" aria-hidden="true" focusable="false" className="ff-svg ff-svg--tall font-sans">
      <Wire d="M140 40V63" s={2} dur={0.6} tip={[140, 64, "d"]} />
      {xs.map((x, k) => {
        const c = x + 38;
        return (
          <g key={x}>
            <Wire d={c === 140 ? "M140 106V147" : `M140 106V126H${c}V147`} s={4 + k * 0.07} dur={0.6} tip={[c, 148, "d"]} />
            <Wire d={c === 140 ? "M140 184V231" : `M${c} 184V204H140V231`} s={6} dur={0.5} />
          </g>
        );
      })}
      <path d={TIP.d(140, 232)} className="ff-tip ff-show" style={t({ s: 6.45 })} />
      <BackArc
        id="ff-t-arc"
        d="M200 254C306 254 306 167 270 167"
        s={7.5}
        dur={0.9}
        tip={[265, 167, "l"]}
        group={{ x: 16, y: 143, w: 248, h: 48 }}
        box={[0, 0, 340, 390]}
      />
      <Verdict x={272} y={224} label={n.rejected} s={7} anchor="end" tone="back" />
      <Wire d="M140 274V327" s={11} dur={0.5} tip={[140, 328, "d"]} ok />
      <Verdict x={152} y={305} label={n.approved} s={10.6} anchor="start" tone="ok" />

      <Node x={80} y={0} w={120} h={40} lines={[n.request]} s={0} tone="pilot" />
      <Node x={80} y={66} w={120} h={40} lines={[n.pilot]} s={2.5} tone="pilot" />
      {xs.map((x, k) => (
        <Node key={x} x={x} y={150} w={76} h={34} lines={[n.agents[k] ?? ""]} s={AGENT_START} kind="agent" k={k} size={13} />
      ))}
      <Node x={80} y={234} w={120} h={40} lines={[n.review]} s={6.4} kind="review" />
      <Node x={70} y={330} w={140} h={56} lines={n.delivery} s={12} tone="pilot" />
    </svg>
  );
}

export function FlowFilm({ flow, ws }: { flow: Flow; ws: WorkflowStrings }) {
  const id = "fluxo-diagrama";
  return (
    <figure id={id} data-loop="" data-run="" className="flowfilm mt-10 scroll-mt-6 lg:scroll-mt-20">
      <figcaption className="text-md font-semibold tracking-tight text-papel-50 [font-stretch:92%]">{flow.title}</figcaption>
      <div className="mt-5">
        <Wide n={flow.nodes} />
        <Tall n={flow.nodes} />
      </div>

      {/* Barra de tempo em 7 segmentos (um por capítulo): só existe com movimento ligado. */}
      <div aria-hidden="true" className="ff-bar">
        {SEGMENTS.map(([s, e]) => (
          <span key={s} className="ff-seg">
            <i style={t({ s, d: e - s })} />
          </span>
        ))}
      </div>

      {/* Os 7 capítulos: o texto alternativo do diagrama. Estático = lista numerada; com movimento,
          só o passo atual aparece, como legenda logo abaixo da barra (< md: termo + frase; md+: os
          termos viram a régua). Os botões vêm logo depois, colados ao diagrama. */}
      <ol className="ff-steps">
        {flow.steps.map((st, i) => {
          const [s, e] = CHAPTERS[i as Step];
          return (
            <li key={st.term} className="ff-step" style={t({ s, e })}>
              <span className="ff-term">
                <span className="ff-num">{i + 1}</span>
                {st.term}
              </span>
              <span className="ff-text">{st.text}</span>
            </li>
          );
        })}
      </ol>

      <div className="ff-controls">
        <FlowControls target={id} pause={ws.pause} resume={ws.resume} replay={ws.replay} />
      </div>
    </figure>
  );
}
