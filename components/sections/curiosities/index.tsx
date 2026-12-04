import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { cx } from "@/components/ui/cx";
import type { CuriosityStepId, SectionProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";

/**
 * Curiosidades (direcao-ia-curiosidades.md §4, esteira E10c). Server component, 0 KB de JS:
 * pipeline do canal (sequência real, por isso numerado), nota de custo em <table>, o que os dados
 * ensinaram em ledger e o link do canal. Sem embed, thumbnail ou mídia do YouTube.
 */

const row = (i: number) => ({ "data-reveal": "row", style: { "--i": i } as CSSProperties });
const micro = "duration-(--duration-micro) ease-standard motion-reduce:transition-none";

/**
 * Pipeline ↔ custo sem JS: hover num passo marca as linhas de custo do mesmo passo (data-step ↔
 * data-cost). Só realce: a informação já está nas duas listas. Classes literais por id para o
 * Tailwind gerar; só com ponteiro que tem hover (no toque nada muda).
 */
const LINK_STEP: Record<CuriosityStepId, string> = {
  script: "[@media(hover:hover)]:[&:has([data-step=script]:hover)_[data-cost=script]]:bg-marca-900",
  validate: "[@media(hover:hover)]:[&:has([data-step=validate]:hover)_[data-cost=validate]]:bg-marca-900",
  approve: "[@media(hover:hover)]:[&:has([data-step=approve]:hover)_[data-cost=approve]]:bg-marca-900",
  audio: "[@media(hover:hover)]:[&:has([data-step=audio]:hover)_[data-cost=audio]]:bg-marca-900",
  visual: "[@media(hover:hover)]:[&:has([data-step=visual]:hover)_[data-cost=visual]]:bg-marca-900",
  render: "[@media(hover:hover)]:[&:has([data-step=render]:hover)_[data-cost=render]]:bg-marca-900",
};
const linkSteps = Object.values(LINK_STEP).join(" ");

/** M4 sem JS (só cor, AA): ao passar o ponteiro numa linha, as vizinhas vão para papel-400. */
const fadeSiblings = cx(
  "ledger",
  "[&>*_:is(p,span)]:transition-colors [&>*_:is(p,span)]:duration-(--duration-ui) [&>*_:is(p,span)]:ease-standard",
  "[@media(hover:hover)]:[&:has(>:hover)>:not(:hover)_:is(p,span)]:text-papel-400",
);

const h3 = "text-xl font-semibold tracking-tight text-papel-50 [font-stretch:92%]";

export default async function CuriositiesSection({ dict, lang }: SectionProps) {
  const { pipeline, cost, facts, channel, ...c } = dict.curiosities;
  const ui = getUiStrings(lang);

  return (
    <section id="curiosidades" aria-labelledby="curiosidades-titulo" className="section-y">
      <div className="max-w-column">
        <h2
          id="curiosidades-titulo"
          data-reveal="line"
          className="text-3xl font-bold [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {c.title}
        </h2>
        <p className="measure mt-4 text-md text-papel-50 sm:text-lg">{c.lead}</p>
      </div>

      <div className={cx("mt-12 grid max-w-demo gap-12 lg:grid-cols-[7fr_5fr] lg:gap-10", linkSteps)}>
        <div className="min-w-0">
          <h3 className={h3}>{pipeline.title}</h3>
          {/*
            Fio do pipeline: trilho linha-700 + preenchimento ocre que o E12 anima por view-timeline
            (keyframe `fill`, scaleY a partir do topo). Sem o keyframe, sem suporte ou com
            reduced-motion, o fio fica cheio e estático.
          */}
          <ol
            className={cx(
              "relative mt-6 space-y-6 pl-11 [view-timeline:--pipe_block]",
              "after:absolute after:top-3 after:bottom-3 after:left-[0.9375rem] after:w-px after:bg-linha-700 after:content-['']",
              "before:absolute before:top-3 before:bottom-3 before:left-[0.9375rem] before:z-[1] before:w-px before:origin-top before:bg-barro-400 before:content-['']",
              "motion-safe:supports-[animation-timeline:view()]:before:[animation:fill_linear_both] motion-safe:supports-[animation-timeline:view()]:before:[animation-timeline:--pipe] motion-safe:supports-[animation-timeline:view()]:before:[animation-range:entry_20%_cover_60%]",
            )}
          >
            {pipeline.steps.map((s, i) => (
              <li key={s.id} data-step={s.id} {...row(i)} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-0 -left-11 z-[2] grid size-8 place-items-center rounded-full border border-linha-700 bg-rio-950 text-sm text-papel-300 tabular-nums"
                >
                  {i + 1}
                </span>
                <p className="pt-1 font-medium text-papel-50">
                  <span className="sr-only">{i + 1}. </span>
                  {s.label}
                </p>
                <p className="measure mt-1 text-base text-papel-300">{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="min-w-0 lg:sticky lg:top-12 lg:self-start">
          <div className="rounded-window border border-linha-700 bg-rio-900 p-5 sm:p-6">
            <h3 id="curiosidades-custo" className={h3}>
              {cost.title}
            </h3>
            <table className="mt-4 w-full border-collapse text-base">
              <caption className="sr-only">{cost.caption}</caption>
              <tbody>
                {cost.lines.map((l) => (
                  <tr
                    key={l.label}
                    data-cost={l.step}
                    className={cx("border-t border-linha-700 transition-colors", micro)}
                  >
                    <th scope="row" className="py-2.5 pr-3 pl-2 text-left align-top font-normal text-papel-300">
                      {l.label}
                      {l.tech ? <span className="block font-mono text-xs text-papel-400">{l.tech}</span> : null}
                    </th>
                    <td className="py-2.5 pr-2 text-right align-top whitespace-nowrap text-papel-50 tabular-nums">
                      {l.value}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-controle-500">
                  <th scope="row" className="pt-3 pr-3 pl-2 text-left font-medium text-papel-50">
                    {cost.total.label}
                  </th>
                  <td className="pt-3 pr-2 text-right text-lg font-semibold whitespace-nowrap text-papel-50 tabular-nums">
                    {cost.total.value}
                  </td>
                </tr>
              </tfoot>
            </table>
            <p className="mt-3 pl-2 text-sm text-papel-400">{cost.note}</p>
          </div>
        </div>
      </div>

      <div className="mt-14 max-w-column">
        <h3 className={h3}>{facts.title}</h3>
        <ul className={cx("mt-4 border-b border-linha-700", fadeSiblings)}>
          {facts.items.map((f, i) => (
            <li
              key={f.label}
              {...row(i)}
              className="border-t border-linha-700 py-4 sm:grid sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-baseline sm:gap-x-6"
            >
              <span className="block text-lg font-semibold whitespace-nowrap text-papel-50 tabular-nums">
                {f.value}
              </span>
              <p className="mt-1 text-papel-300 sm:mt-0">
                {f.label}
                {f.asOf ? <span className="block text-sm text-papel-400 tabular-nums">{f.asOf}</span> : null}
              </p>
            </li>
          ))}
        </ul>

        <p className="measure mt-10 text-base text-papel-300">{channel.closing}</p>
        {/* P2: marca-texto cresce sob o rótulo e a seta vai (3px,-3px) no hover/foco. Não é CTA ocre. */}
        <p className="mt-4">
          <a
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-describedby="curiosidades-canal-aba"
            className="group inline-flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1"
          >
            <span className="inline-flex items-center gap-1 text-md font-medium text-papel-50">
              <span
                className={cx(
                  "bg-[linear-gradient(var(--color-marca-900),var(--color-marca-900))] bg-[length:0%_100%] bg-no-repeat box-decoration-clone",
                  "transition-[background-size] group-hover:bg-[length:100%_100%] group-focus-visible:bg-[length:100%_100%]",
                  "duration-(--duration-ui) ease-standard motion-reduce:transition-none",
                )}
              >
                {channel.cta}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.75}
                className={cx(
                  "size-4 shrink-0 text-papel-400 transition-[translate,color]",
                  "group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:text-barro-400",
                  "group-focus-visible:translate-x-[3px] group-focus-visible:-translate-y-[3px] group-focus-visible:text-barro-400",
                  "duration-(--duration-ui) ease-standard motion-reduce:transition-none",
                )}
              />
            </span>
            <span className="font-mono text-sm text-papel-300">{channel.handle}</span>
          </a>
          <span id="curiosidades-canal-aba" className="sr-only">
            {ui.opensNewTab}
          </span>
        </p>
      </div>
    </section>
  );
}
