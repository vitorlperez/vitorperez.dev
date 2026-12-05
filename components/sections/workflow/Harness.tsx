import { cx } from "@/components/ui/cx";
import { Chip } from "@/components/ui/Chip";
import { Disclosure } from "@/components/ui/Disclosure";
import type { HarnessBlock, HarnessRole } from "@/content/site/types";
import { RuleHeading, fadeSiblings, row } from "./ledger";

/**
 * V10 · Herdr e hh à vista (#fluxo-harness). Server component, 0 JS: frase curta, o diagrama do
 * harness (SVG inline, role=img + <title>/<desc>), os 8 papéis globais de `hh config` com modelo,
 * medidor de esforço e as skills como chips, e "Ver papéis e skills" (Disclosure) com o que cada um
 * faz. O diagrama tem duas composições: horizontal (sm+) e vertical (< 640px, legível em 390); a
 * outra fica display:none, então nem conta nem é lida. Nada anima: CLS 0 e RM de graça.
 */

const LEVEL: Record<HarnessRole["effort"], number> = { low: 1, medium: 2, high: 3 };

/** Esforço como medidor de 3 barras (ocre = nível); o texto vai só para o leitor de tela. */
function EffortMeter({ level, label }: { level: number; label?: string }) {
  return (
    <span className="inline-flex items-end gap-0.5">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={cx("w-1.5 rounded-[1px]", n <= level ? "bg-barro-400" : "bg-linha-700")}
          style={{ height: `${0.375 + n * 0.1875}rem` }}
        />
      ))}
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}

type D = HarnessBlock["diagram"];

/** Peças comuns às duas composições do SVG. */
function Box({ x, y, w, h, label, tone = "lane", dim }: { x: number; y: number; w: number; h: number; label?: string; tone?: "lane" | "pilot"; dim?: boolean }) {
  return (
    <g className={dim ? "opacity-55" : undefined}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={7}
        className={tone === "pilot" ? "fill-marca-900 stroke-barro-400" : "fill-rio-800 stroke-controle-500"}
        strokeWidth={1.25}
      />
      {label ? (
        <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize={14} className="fill-papel-50 font-medium">
          {label}
        </text>
      ) : null}
    </g>
  );
}

function Markers({ id }: { id: string }) {
  return (
    <defs>
      <marker id={`${id}-a`} viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
        <path d="M0 0.5 L7.5 4 L0 7.5 Z" className="fill-papel-400" />
      </marker>
      <marker id={`${id}-r`} viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
        <path d="M0 0.5 L7.5 4 L0 7.5 Z" className="fill-barro-400" />
      </marker>
    </defs>
  );
}

const flow = "fill-none stroke-papel-400";
const back = "fill-none stroke-barro-400";

function Legend({ x, y, label, id }: { x: number; y: number; label: string; id: string }) {
  return (
    <g>
      <path d={`M${x} ${y - 4} h26`} className={back} strokeWidth={1.5} strokeDasharray="4 3" markerEnd={`url(#${id}-r)`} />
      <text x={x + 34} y={y} fontSize={13} className="fill-papel-300">
        {label}
      </text>
    </g>
  );
}

/** Horizontal (sm+): piloto à esquerda, 3 esteiras, entrega à direita. viewBox 704 = 44rem. */
function DiagramWide({ d, id }: { d: D; id: string }) {
  const lanes = [78, 158, 238];
  return (
    <svg viewBox="0 0 704 280" role="img" aria-labelledby={`${id}-t ${id}-d`} className="hidden h-auto w-full font-sans sm:block">
      <title id={`${id}-t`}>{d.title}</title>
      <desc id={`${id}-d`}>{d.desc}</desc>
      <Markers id={id} />
      <text x={146} y={22} fontSize={13} className="fill-papel-300">
        {d.lanes}
      </text>
      <Legend x={350} y={22} label={d.rejects} id={id} />
      {lanes.map((y, i) => (
        <g key={y}>
          <rect x={144} y={y - 30} width={312} height={60} rx={12} className="fill-rio-900" />
          <path d={`M96 158 C128 158 128 ${y} 158 ${y}`} className={flow} strokeWidth={1.25} markerEnd={`url(#${id}-a)`} />
          <Box x={160} y={y - 18} w={104} h={36} label={i === 0 ? d.worker : undefined} dim={i > 0} />
          <path d={`M264 ${y} H334`} className={flow} strokeWidth={1.25} markerEnd={`url(#${id}-a)`} />
          <path
            d={`M388 ${y - 18} C388 ${y - 30} 212 ${y - 30} 212 ${y - 20}`}
            className={back}
            strokeWidth={1.5}
            strokeDasharray="4 3"
            markerEnd={`url(#${id}-r)`}
          />
          <Box x={336} y={y - 18} w={104} h={36} label={i === 0 ? d.reviewer : undefined} dim={i > 0} />
          <path d={`M440 ${y} C530 ${y} 530 158 582 158`} className={flow} strokeWidth={1.25} markerEnd={`url(#${id}-a)`} />
        </g>
      ))}
      <Box x={0} y={140} w={96} h={36} label={d.pilot} tone="pilot" />
      <rect x={584} y={128} width={120} height={60} rx={7} className="fill-marca-900 stroke-barro-400" strokeWidth={1.25} />
      <text x={644} y={153} textAnchor="middle" fontSize={14} className="fill-papel-50 font-medium">
        <tspan x={644}>{d.delivery[0]}</tspan>
        <tspan x={644} dy={18}>
          {d.delivery[1]}
        </tspan>
      </text>
    </svg>
  );
}

/** Vertical (< 640px): piloto no topo, 3 colunas de esteira, entrega embaixo. ~1:1 em 390. */
function DiagramTall({ d, id }: { d: D; id: string }) {
  const cols = [58, 170, 282];
  return (
    <svg viewBox="0 0 340 424" role="img" aria-labelledby={`${id}-t ${id}-d`} className="h-auto w-full font-sans sm:hidden">
      <title id={`${id}-t`}>{d.title}</title>
      <desc id={`${id}-d`}>{d.desc}</desc>
      <Markers id={id} />
      {cols.map((c, i) => (
        <g key={c}>
          <rect x={c - 52} y={96} width={104} height={164} rx={12} className="fill-rio-900" />
          <path d={`M${c} 56 V108`} className={flow} strokeWidth={1.25} markerEnd={`url(#${id}-a)`} />
          <Box x={c - 46} y={110} w={92} h={36} label={i === 0 ? d.worker : undefined} dim={i > 0} />
          <path d={`M${c - 10} 146 V204`} className={flow} strokeWidth={1.25} markerEnd={`url(#${id}-a)`} />
          <path d={`M${c + 10} 206 V148`} className={back} strokeWidth={1.5} strokeDasharray="4 3" markerEnd={`url(#${id}-r)`} />
          <Box x={c - 46} y={206} w={92} h={36} label={i === 0 ? d.reviewer : undefined} dim={i > 0} />
          <path d={`M${c} 242 C${c} 296 170 284 170 318`} className={flow} strokeWidth={1.25} markerEnd={`url(#${id}-a)`} />
        </g>
      ))}
      <path d={`M170 36 V56 M58 56 H282`} className={flow} strokeWidth={1.25} />
      {/* O rótulo das esteiras pousa no barramento, com fundo da página por baixo. */}
      <rect x={96} y={45} width={148} height={22} rx={4} className="fill-rio-950" />
      <text x={170} y={61} textAnchor="middle" fontSize={13} className="fill-papel-300">
        {d.lanes}
      </text>
      <Box x={110} y={0} w={120} h={36} label={d.pilot} tone="pilot" />
      <rect x={100} y={320} width={140} height={58} rx={7} className="fill-marca-900 stroke-barro-400" strokeWidth={1.25} />
      <text x={170} y={344} textAnchor="middle" fontSize={14} className="fill-papel-50 font-medium">
        <tspan x={170}>{d.delivery[0]}</tspan>
        <tspan x={170} dy={18}>
          {d.delivery[1]}
        </tspan>
      </text>
      <Legend x={128} y={412} label={d.rejects} id={id} />
    </svg>
  );
}

export function WorkflowHarness({ harness: h }: { harness: HarnessBlock }) {
  return (
    <div className="mt-12">
      <RuleHeading id="fluxo-harness">{h.title}</RuleHeading>
      <p className="measure mt-4 text-base text-papel-300">{h.lead}</p>

      <figure className="mt-6">
        <DiagramWide d={h.diagram} id="fluxo-diagrama-h" />
        <DiagramTall d={h.diagram} id="fluxo-diagrama-v" />
      </figure>

      {/* Os 8 papéis de `hh config`: nome · modelo · esforço (medidor) e as skills que carrega. */}
      <div className="mt-8 flex items-center justify-end gap-2 text-sm text-papel-400">
        <EffortMeter level={2} />
        <span>{h.effortLabel}</span>
      </div>
      <ul
        aria-label={h.rolesLabel}
        className={cx("mt-2 grid border-b border-linha-700 sm:grid-cols-2 sm:gap-x-8", fadeSiblings)}
      >
        {h.roles.map((r, i) => (
          <li key={r.id} {...row(i)} className="border-t border-linha-700 py-3">
            <div className="flex items-baseline gap-3">
              <code className="font-mono text-sm font-medium text-papel-50">{r.id}</code>
              <span className="text-sm text-papel-300">{r.model}</span>
              <span className="ml-auto self-center">
                <EffortMeter level={LEVEL[r.effort]} label={h.efforts[r.effort]} />
              </span>
            </div>
            {r.skills.length ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {r.skills.map((s) => (
                  <li key={s}>
                    <Chip className="font-mono text-xs">{s}</Chip>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>

      <Disclosure summary={h.more.label} className="mt-4">
        <div className="measure space-y-6 text-base">
          <div>
            <h4 className="font-semibold text-papel-50">{h.more.rolesTitle}</h4>
            <dl className="mt-2 space-y-2">
              {h.roles.map((r) => (
                <div key={r.id}>
                  <dt className="inline font-mono text-sm text-papel-50">{r.id}</dt>{" "}
                  <dd className="inline text-papel-300">{r.does}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h4 className="font-semibold text-papel-50">{h.more.skillsTitle}</h4>
            <p className="mt-1 text-papel-400">{h.more.skillsNote}</p>
            <dl className="mt-2 space-y-2">
              {h.more.skills.map((s) => (
                <div key={s.name}>
                  <dt className="inline font-mono text-sm text-papel-50">{s.name}</dt>{" "}
                  <dd className="inline text-papel-300">{s.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Disclosure>
    </div>
  );
}
