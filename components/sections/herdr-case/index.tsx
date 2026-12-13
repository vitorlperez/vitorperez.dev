import { Check, CircleDashed, Pause } from "lucide-react";
import type { ReactNode } from "react";
import { navHref } from "@/components/shell/contract";
import type { HerdrCasePage } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { LinkP2 } from "../curiosities/LinkP2";
import { Block, DefinitionList } from "./Block";
import { CaseFlow } from "./CaseFlow";
import { FactList } from "./FactList";
import { HarnessTable } from "./HarnessTable";
import { HerdrCase, PILOT_ANCHOR } from "./HerdrCase";
import { Print } from "./Print";
import { Rails } from "./Rails";
import { Rich } from "./Rich";
import { CaseSetup } from "./Setup";
import { TestsStair } from "./TestsStair";
import "./case.css";

/**
 * Página do case Herdr (/[lang]/herdr, direcao-v5-case-herdr.md §b). Server Component, um documento
 * parado: coluna editorial única, nenhuma animação automática e nenhuma ilha nova (a única ilha é o
 * CopyButton do #setup, chunk compartilhado com o Contato). Texto só de getHerdrCase(lang).
 * Os blocos são <section id> irmãs dentro do <article> (o shell faz o scrollspy por elas); os ids
 * vêm do content e não colidem com os 7 da home. Links entre páginas são <a> simples.
 */
export default function HerdrCaseView({ c, lang }: { c: HerdrCasePage; lang: Lang }) {
  const ui = getUiStrings(lang);

  return (
    <article className="max-w-column section-y">
      <header>
        <a
          href={navHref(lang, "fluxo")}
          className="-ml-1 inline-flex min-h-11 items-center px-1 text-sm text-papel-300 underline decoration-linha-700 underline-offset-4 transition-colors duration-(--duration-ui) ease-standard hover:text-papel-50 hover:decoration-papel-300 motion-reduce:transition-none"
        >
          {c.back}
        </a>
        <h1 className="mt-4 text-3xl font-bold text-balance [font-stretch:90%] [font-variation-settings:'opsz'_96]">
          {c.title}
        </h1>
        <p className="measure mt-5 text-md text-papel-50 sm:text-lg">{c.lead}</p>

        {/* Nota de autoria: o único bloco ocre grande da tela (direcao.md §2.1). */}
        <aside aria-label={c.authorship.label} className="measure mt-8 border-l-2 border-barro-400 py-1 pl-5">
          <p className="font-semibold text-papel-50">{c.authorship.label}</p>
          <p className="mt-1 text-papel-300">
            <Rich text={c.authorship.text} />
          </p>
        </aside>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
          <p className="text-sm text-papel-400">{c.dataline.asOf}</p>
          <ul className="flex flex-wrap gap-x-6">
            {c.dataline.links.map((l) => (
              <li key={l.href}>
                <LinkP2 href={l.href} newTabLabel={ui.opensNewTab}>
                  {l.label}
                </LinkP2>
              </li>
            ))}
          </ul>
        </div>

        {/* Sumário: os blocos não são sequência, então sem numeração. data-spy → aria-current pelo shell. */}
        <nav aria-labelledby="case-sumario" className="mt-10 border-t border-linha-700 pt-4">
          <p id="case-sumario" className="text-sm text-papel-400">
            {c.toc.label}
          </p>
          <ul className="mt-1 flex flex-wrap gap-x-5">
            {c.toc.items.map((it) => (
              <li key={it.id}>
                <a
                  href={`#${it.id}`}
                  data-spy={it.id}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center text-papel-300 underline decoration-transparent underline-offset-4 transition-colors duration-(--duration-ui) ease-standard hover:text-papel-50 hover:decoration-papel-300 aria-[current=location]:text-papel-50 aria-[current=location]:decoration-barro-400 motion-reduce:transition-none"
                >
                  {it.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <Block id={c.problem.id} title={c.problem.title}>
        <p className="measure mt-4 text-base text-papel-300">{c.problem.body}</p>
        <DefinitionList items={c.problem.wants} />
      </Block>

      <Block id={c.flow.id} title={c.flow.title}>
        <p className="measure mt-4 text-base text-papel-300">{c.flow.lead}</p>
        <CaseFlow flow={c.flow} />
        <p className="measure mt-6 text-base text-papel-300">
          <Rich text={c.flow.after} />
        </p>
      </Block>

      <Block id={c.built.id} title={c.built.title}>
        <p className="measure mt-4 text-base text-papel-300">
          <Rich text={c.built.lead} />
        </p>
        <DefinitionList items={c.built.items} extra={(i) => builtExtra(c, i)}>
          {(d) => <Rich text={d} />}
        </DefinitionList>
      </Block>

      <Block id={c.harnesses.id} title={c.harnesses.title}>
        <p className="measure mt-4 text-base text-papel-300">{c.harnesses.lead}</p>
        <HarnessTable h={c.harnesses} />
        <Rails rails={c.harnesses.rails} />
        <h3 className="mt-10 font-semibold text-papel-50">{c.harnesses.why.title}</h3>
        <div className="measure mt-2 space-y-3 text-papel-300">
          {c.harnesses.why.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="measure mt-6 text-sm text-papel-400">{c.harnesses.footnote}</p>
      </Block>

      <Block id={c.numbers.id} title={c.numbers.title}>
        <p className="mt-4 text-sm text-papel-400">{c.numbers.asOf}</p>
        <h3 className="mt-6 font-semibold text-papel-50">{c.numbers.space.title}</h3>
        <FactList items={c.numbers.space.items} />
        <TestsStair {...c.numbers.space.tests} />
        <h3 className="mt-12 font-semibold text-papel-50">{c.numbers.platform.title}</h3>
        <FactList items={c.numbers.platform.items} />
        <p className="measure mt-4 text-papel-300">{c.numbers.platform.note}</p>
      </Block>

      <Block id={c.learned.id} title={c.learned.title}>
        <DefinitionList items={c.learned.items} />
        <blockquote className="mt-10 max-w-[30ch] text-2xl font-semibold text-balance text-papel-50 [font-stretch:92%]">
          <p>{c.learned.quote}</p>
        </blockquote>
      </Block>

      <Block id={c.state.id} title={c.state.title}>
        <div className="mt-6 grid gap-8">
          <StateList label={c.state.done.label} items={c.state.done.items} icon={<Check aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-varzea-300" />} />
          <StateList label={c.state.pending.label} items={c.state.pending.items} icon={<CircleDashed aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-papel-400" />} />
          <StateList label={c.state.paused.label} items={c.state.paused.items} icon={<Pause aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-papel-400" />} />
        </div>
      </Block>

      <Block id={c.stack.id} title={c.stack.title}>
        <div className="grid gap-x-8 sm:grid-cols-2">
          {[c.stack.external, c.stack.mine].map((g) => (
            <div key={g.label} className="mt-6">
              <h3 className="font-semibold text-papel-50">{g.label}</h3>
              <dl className="mt-3 border-b border-linha-700">
                {g.items.map((it) => (
                  <div key={it.term} className="border-t border-linha-700 py-3">
                    <dt className="font-medium text-papel-50">
                      <Rich text={it.term} />
                    </dt>
                    <dd className="mt-1 text-papel-300">
                      <Rich text={it.detail} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Block>

      <Block id={c.practice.id} title={c.practice.title}>
        <HerdrCase text={c.practice} lang={lang} newTabLabel={ui.opensNewTab} />
      </Block>

      <Block id={c.setup.id} title={c.setup.title}>
        <CaseSetup setup={c.setup} ui={ui} />
      </Block>
    </article>
  );
}

/** Coluna do detalhe no ledger (44rem − 12rem do termo − gap) e metade dela para os prints altos. */
const DETAIL_SIZES = "(min-width: 768px) 30rem, 92vw";
const HALF_SIZES = "(min-width: 768px) 15rem, 45vw";

/**
 * Prints e link do bloco "O que construí" (c.3/c.5), por posição da linha em `built.items` (a mesma
 * em PT e EN; o teste de forma do content garante): Esteiras (3) → os 2 painéis lado a lado;
 * Conversa limpa (4) → o chat; Interface enxuta (5) → link para o print das 15h16, sem repetir a
 * imagem; Visualizador em abas (6) → o Mermaid. As outras linhas ficam só com texto.
 */
function builtExtra(c: HerdrCasePage, i: number): ReactNode {
  const { shots } = c.built;
  switch (i) {
    case 3:
      return (
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Print id="esteira" text={shots.esteira} sizes={HALF_SIZES} />
          <Print id="esteiraPlano" text={shots.esteiraPlano} sizes={HALF_SIZES} />
        </div>
      );
    case 4:
      return <Print id="conversa" text={shots.conversa} sizes={DETAIL_SIZES} className="mt-4" />;
    case 5:
      return (
        <a
          href={`#${PILOT_ANCHOR}`}
          className="mt-1 inline-flex min-h-11 items-center text-sm text-papel-50 underline decoration-linha-700 underline-offset-4 transition-colors duration-(--duration-ui) ease-standard hover:decoration-papel-300 motion-reduce:transition-none"
        >
          {c.built.crewLink}
        </a>
      );
    case 6:
      return <Print id="visualizador" text={shots.visualizador} sizes={DETAIL_SIZES} className="mt-4" />;
    default:
      return null;
  }
}

function StateList({ label, items, icon }: { label: string; items: string[]; icon: ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold text-papel-50">{label}</h3>
      <ul className="mt-3 space-y-2">
        {items.map((it) => (
          <li key={it} className="flex gap-3 text-papel-300">
            {icon}
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
