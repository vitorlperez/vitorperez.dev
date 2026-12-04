import type { CSSProperties, ReactNode } from "react";
import HarnessDemo from "@/components/demos/harness";
import { HarnessCaption, HarnessReplica } from "@/components/demos/harness/HarnessReplica";
import { rejectedCount } from "@/components/demos/harness/engine";
import { cx } from "@/components/ui/cx";
import { Chip } from "@/components/ui/Chip";
import type { SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";
import { LinkP2 } from "../curiosities/LinkP2";

/**
 * Fluxo com IA (direcao-ia-curiosidades.md §2, esteira E10c). Server component, 0 KB de JS próprio:
 * Herdr, princípios e números do hub financeiro saem como HTML em ledger (sem numeração, sem tiles).
 * Só a demo dos bastidores (#fluxo-bastidores, E10d) é ilha cliente, no padrão do Arquivio.
 */

const row = (i: number) => ({ "data-reveal": "row", style: { "--i": i } as CSSProperties });

/**
 * M4 sem JS: passar o ponteiro numa linha esmaece as vizinhas para papel-400 (AA sobre rio-950),
 * só por cor (nunca opacity). `ledger` fica para o runtime do E12.
 */
const fadeSiblings = cx(
  "ledger",
  "[&>*_:is(dt,dd,p,span)]:transition-colors [&>*_:is(dt,dd,p,span)]:duration-(--duration-ui) [&>*_:is(dt,dd,p,span)]:ease-standard",
  "[@media(hover:hover)]:[&:has(>:hover)>:not(:hover)_:is(dt,dd,p,span)]:text-papel-400",
);

/** Subtítulo de bloco: nome + fio até a borda (o "Herdr ────" do layout). */
function RuleHeading({ id, as: Tag = "h3", children }: { id?: string; as?: "h3" | "h4"; children: ReactNode }) {
  return (
    <Tag
      id={id}
      className={cx(
        "flex items-center gap-4 font-semibold tracking-tight text-papel-50 [font-stretch:92%]",
        Tag === "h3" ? "text-xl" : "text-md",
        id && "scroll-mt-6 lg:scroll-mt-20",
      )}
    >
      <span className="shrink-0">{children}</span>
      <span aria-hidden="true" className="h-px min-w-8 flex-1 bg-linha-700" />
    </Tag>
  );
}

export default async function WorkflowSection({ dict, lang }: SectionProps) {
  const { workflow } = dict;
  const { herdr, method, behindTheScenes: bts } = workflow;
  const ui = getUiStrings(lang);
  const lead = bts.lead.replace("{rejected}", String(rejectedCount()));

  return (
    <section id="fluxo" aria-labelledby="fluxo-titulo" className="section-y">
      <div className="max-w-column">
        <h2
          id="fluxo-titulo"
          data-reveal="line"
          className="text-3xl font-bold [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {workflow.title}
        </h2>
        <p className="mt-4 text-md text-papel-50 sm:text-lg">{workflow.lead}</p>

        {/* Herdr: o que é + stack + link (só se houver URL). */}
        <div className="mt-12">
          <RuleHeading>{herdr.title}</RuleHeading>
          <div className="measure mt-4 space-y-4 text-base text-papel-300">
            {herdr.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {herdr.stack.length ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {herdr.stack.map((s) => (
                <li key={s}>
                  <Chip>{s}</Chip>
                </li>
              ))}
            </ul>
          ) : null}
          {herdr.links.length ? (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {herdr.links.map((l) => (
                <li key={l.href}>
                  {/* P2, sem aria-label: o nome acessível é o rótulo + aviso de nova aba. */}
                  <LinkP2 href={l.href} newTabLabel={ui.opensNewTab}>
                    {l.label}
                  </LinkP2>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-10">
            <RuleHeading as="h4">{herdr.principlesTitle}</RuleHeading>
            <dl className={cx("mt-4 border-b border-linha-700", fadeSiblings)}>
              {herdr.principles.map((p, i) => (
                <div
                  key={p.term}
                  {...row(i)}
                  className="border-t border-linha-700 py-4 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-x-8"
                >
                  <dt className="font-medium text-papel-50">{p.term}</dt>
                  <dd className="mt-1 text-papel-300 lg:mt-0">{p.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* O método num produto real: valor + rótulo em ledger, sem contador animado. */}
        <div className="mt-14">
          <RuleHeading>{method.title}</RuleHeading>
          <p className="measure mt-4 text-base text-papel-300">{method.lead}</p>
          <ul className={cx("mt-4 border-b border-linha-700", fadeSiblings)}>
            {method.facts.map((f, i) => (
              <li
                key={f.label}
                {...row(i)}
                className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-4 border-t border-linha-700 py-4 sm:gap-x-6"
              >
                <span className="text-lg font-semibold text-papel-50 tabular-nums">{f.value}</span>
                <p className="text-papel-300">
                  {f.label}
                  {f.asOf ? <span className="text-papel-400"> ({f.asOf})</span> : null}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14">
          <RuleHeading id="fluxo-bastidores">{bts.title}</RuleHeading>
          <p className="measure mt-4 text-base text-papel-300">{lead}</p>
        </div>
      </div>

      <div className="mt-8">
        <HarnessDemo
          lang={lang}
          title={bts.demoTitle}
          fallback={<HarnessReplica lang={lang} title={bts.demoTitle} />}
          caption={<HarnessCaption lang={lang} />}
        />
      </div>
    </section>
  );
}
