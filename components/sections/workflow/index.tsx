import HarnessDemo from "@/components/demos/harness";
import { HarnessCaption, HarnessReplica } from "@/components/demos/harness/HarnessReplica";
import { rejectedCount } from "@/components/demos/harness/engine";
import { cx } from "@/components/ui/cx";
import { Disclosure } from "@/components/ui/Disclosure";
import type { SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";
import { FlowFilm } from "./FlowFilm";
import { HerdrCase } from "./HerdrCase";
import { HowItWorks } from "./HowItWorks";
import { RuleHeading, fadeSiblings, row } from "./ledger";
import { OpenOnHash } from "./OpenOnHash";
import { WorkflowSetup } from "./Setup";
import { getWorkflowStrings } from "./strings";

/**
 * Fluxo com IA (direcao-v3-herdr.md §0). Server component, sem modais, de cima para baixo:
 * título + linha-guia → o diagrama tipo vídeo (#fluxo-diagrama, FlowFilm: relógio CSS, a única ilha
 * é Pausar/Repetir) → "O que há por trás" (#fluxo-como) → os 3 números do projeto da Reino Capital →
 * "Copie o meu setup" (#setup, só o prompt) → o caso real deste site com os prints (#fluxo-caso) →
 * Bastidores (#fluxo-bastidores). A demo dos bastidores segue como ilha, FECHADA dentro de "Ver os
 * bastidores" (Disclosure, decisão do usuário na V5 r3): o LazyDemo só monta a demo quando o painel
 * aberto entra na tela.
 */
export default async function WorkflowSection({ dict, lang }: SectionProps) {
  const { workflow } = dict;
  const { flow, how, method, behindTheScenes: bts } = workflow;
  const ui = getUiStrings(lang);
  const ws = getWorkflowStrings(lang);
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

        {flow ? <FlowFilm flow={flow} ws={ws} /> : null}
        {how ? <HowItWorks how={how} newTabLabel={ui.opensNewTab} /> : null}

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

        {workflow.setup ? <WorkflowSetup setup={workflow.setup} ui={ui} /> : null}

        {workflow.herdrCase ? <HerdrCase text={workflow.herdrCase} lang={lang} newTabLabel={ui.opensNewTab} /> : null}

        <div className="mt-14">
          <RuleHeading id="fluxo-bastidores">{bts.title}</RuleHeading>
          <p className="measure mt-4 text-base text-papel-300">{lead}</p>
        </div>
      </div>

      {/* Fechado: o <details> fechado não tem caixa, então o LazyDemo (gatilho "viewport") só
          monta a demo depois de aberto; a altura muda só por ação da pessoa (CLS 0). */}
      {/* #fluxo-bastidores (citação, ou o reload do "Tentar de novo" da demo) abre o replay. */}
      <OpenOnHash hash="fluxo-bastidores" target="fluxo-bastidores-replay" />
      <Disclosure
        id="fluxo-bastidores-replay"
        summary={ws.showReplay}
        className="mt-6 [&::details-content]:[overflow-clip-margin:0.5rem]"
        contentClassName="pt-4 pb-2"
      >
        <HarnessDemo
          lang={lang}
          title={bts.demoTitle}
          fallback={<HarnessReplica lang={lang} title={bts.demoTitle} />}
          // A legenda de 2 frases saiu da vista: está no Disclosure logo abaixo (bts.more).
          caption={bts.more ? null : <HarnessCaption lang={lang} />}
        />
        {bts.more ? (
          <Disclosure summary={bts.more.label} className="mt-4 max-w-column">
            <div className="measure space-y-2 text-base text-papel-300">
              {bts.more.body?.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Disclosure>
        ) : null}
      </Disclosure>
    </section>
  );
}
