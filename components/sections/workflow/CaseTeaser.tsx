import { cx } from "@/components/ui/cx";
import type { SiteDict } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { RuleHeading, fadeSiblings, row } from "./ledger";

type Teaser = NonNullable<SiteDict["workflow"]["caseTeaser"]>;

const link =
  "inline-flex min-h-11 items-center font-medium text-papel-50 underline decoration-linha-700 underline-offset-4 transition-colors duration-(--duration-ui) ease-standard hover:decoration-papel-300 motion-reduce:transition-none";

/**
 * Resumo do case Herdr na home (#fluxo-case-resumo, direcao-v5-case-herdr.md §a). Server Component,
 * 0 JS: 2 frases, 3 números em ledger (valor + rótulo, sem contador) e 2 links para a página do case.
 * Links entre páginas são <a> simples (o shell não usa next/link entre rotas).
 */
export function CaseTeaser({ teaser, lang }: { teaser: Teaser; lang: Lang }) {
  return (
    <div className="mt-14">
      <RuleHeading id="fluxo-case-resumo">{teaser.title}</RuleHeading>
      <p className="measure mt-4 text-base text-papel-300">{teaser.body}</p>
      <ul className={cx("mt-4 border-b border-linha-700", fadeSiblings)}>
        {teaser.facts.map((f, i) => (
          <li
            key={f.label}
            {...row(i)}
            className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-4 border-t border-linha-700 py-4 sm:gap-x-6"
          >
            <span className="text-lg font-semibold text-papel-50 tabular-nums">{f.value}</span>
            <p className="text-papel-300">
              {f.label}
              {f.asOf ? <span className="whitespace-nowrap text-papel-400"> ({f.asOf})</span> : null}
            </p>
          </li>
        ))}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        <li>
          <a href={`/${lang}/herdr`} className={link}>
            {teaser.readLabel}
          </a>
        </li>
        <li>
          <a href={`/${lang}/herdr#setup`} className={link}>
            {teaser.setupLabel}
          </a>
        </li>
      </ul>
    </div>
  );
}
