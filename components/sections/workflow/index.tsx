import HarnessDemo from "@/components/demos/harness";
import { HarnessCaption, HarnessReplica } from "@/components/demos/harness/HarnessReplica";
import { rejectedCount } from "@/components/demos/harness/engine";
import { cx } from "@/components/ui/cx";
import { Chip } from "@/components/ui/Chip";
import { Dialog } from "@/components/ui/Dialog";
import { Disclosure } from "@/components/ui/Disclosure";
import type { SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";
import { LinkP2 } from "../curiosities/LinkP2";
import { WorkflowHarness } from "./Harness";
import { HerdrCase } from "./HerdrCase";
import { RuleHeading, fadeSiblings, row } from "./ledger";
import { OpenOnHash } from "./OpenOnHash";
import { WorkflowSetup } from "./Setup";
import { getWorkflowStrings } from "./strings";

/**
 * Fluxo com IA (direcao-ia-curiosidades.md §2, E10c; direcao-v2 §3.2–3.3, V5). Server component:
 * à vista ficam os 4 princípios do hh, os 3 números do projeto da Reino Capital e 2 botões. Os 2 únicos modais do
 * site moram aqui: "Como funciona o hh" (o texto do Herdr/hh, a stack e os links) e "Reproduzir meu
 * setup" (requisitos, passos, skills, prompt e links; `#setup` abre na carga). O conteúdo dos dois
 * é HTML do servidor dentro do <dialog>; a ilha é só o Dialog (≤ 1 KB gz) e o CopyButton.
 * A demo dos bastidores (#fluxo-bastidores, E10d) segue como ilha, mas começa FECHADA dentro de
 * "Ver os bastidores" (Disclosure, decisão do usuário na V5 r3): sem JS abre e mostra a réplica
 * estática; com JS, o LazyDemo só monta a demo quando o painel aberto entra na tela. A legenda
 * virou "Ver como ler o registro", aninhada depois da demo.
 */

/**
 * Comando do hh com flag ("hh lane set --source") vira <code> sem quebra: sem isso a linha quebrava
 * entre os dois hífens ("hh lane set -" / "-source"), que lê como outro flag (revisão visual v12, A1).
 * O texto continua vindo de content/; aqui só se marca o trecho. ~20 caracteres em mono cabem a 360px.
 */
const HH_FLAG = /(\bhh(?: [a-z][a-z-]*)+ --[a-z][a-z-]*)/g;
function withCommands(text: string) {
  const parts = text.split(HH_FLAG);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 ? (
      <code key={i} className="font-mono text-[0.875em] whitespace-nowrap text-papel-50">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export default async function WorkflowSection({ dict, lang }: SectionProps) {
  const { workflow } = dict;
  const { herdr, method, behindTheScenes: bts, dialogs } = workflow;
  const ui = getUiStrings(lang);
  const ws = getWorkflowStrings(lang);
  const lead = bts.lead.replace("{rejected}", String(rejectedCount()));

  /** Corpo do modal "Como funciona o hh" (ou do bloco à vista, se o dicionário não tiver o modal). */
  const herdrBody = (
    <>
      <div className="space-y-4 text-base text-papel-300">
        {herdr.body.map((p) => (
          <p key={p}>{withCommands(p)}</p>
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
    </>
  );

  const setupBody = (inDialog: boolean) =>
    workflow.setup ? (
      <WorkflowSetup setup={workflow.setup} skills={workflow.skills} herdrLinks={herdr.links} ui={ui} inDialog={inDialog} />
    ) : null;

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

        {/* V10: o que é o Herdr + hh, o diagrama do harness, os papéis e as skills, à vista. */}
        {workflow.harness ? <WorkflowHarness harness={workflow.harness} /> : null}

        {/* Sem o modal no dicionário, o texto do Herdr fica à vista (nada some). */}
        {dialogs?.herdr ? null : (
          <div className="mt-12">
            <RuleHeading>{herdr.title}</RuleHeading>
            <div className="measure mt-4">{herdrBody}</div>
          </div>
        )}

        {/* Princípios: título + 1 linha, em ledger (sem numeração, sem tiles). */}
        <div className="mt-12">
          <RuleHeading>{herdr.principlesTitle}</RuleHeading>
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

        {/* Os 2 modais (teto do §3.3). Gatilhos lado a lado: os dois são desvios opcionais. */}
        {dialogs?.herdr || (dialogs?.setup && workflow.setup) ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {dialogs?.herdr ? (
              <Dialog
                id="fluxo-hh"
                headingLevel={3}
                title={dialogs.herdr.title}
                triggerLabel={dialogs.herdr.trigger}
                closeLabel={dialogs.herdr.close}
              >
                <div className="measure">{herdrBody}</div>
                {/* V8: o caso real (esta rodada v2) fica só no modal: fechado, não soma texto à vista. */}
                {workflow.herdrCase ? (
                  <HerdrCase text={workflow.herdrCase} lang={lang} newTabLabel={ui.opensNewTab} />
                ) : null}
              </Dialog>
            ) : null}
            {dialogs?.setup && workflow.setup ? (
              // #setup abre na carga e no hashchange: uma resposta da caixa de pergunta pode citar.
              <Dialog
                id="setup"
                openOnHash
                headingLevel={3}
                title={dialogs.setup.title}
                triggerLabel={dialogs.setup.trigger}
                closeLabel={dialogs.setup.close}
              >
                {setupBody(true)}
              </Dialog>
            ) : null}
          </div>
        ) : null}

        {/* Sem o modal no dicionário, o setup fica à vista. */}
        {dialogs?.setup ? null : setupBody(false)}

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
