import type { ReactNode } from "react";
import { RuleHeading } from "../workflow/ledger";

/**
 * Um bloco do case: <section id> de nível mais alto dentro de <main> (o scrollspy do shell lê
 * `main section[id]:not(section section)`, ver revisar-rota-shell-s/rodada2.md). O id vem do content;
 * o título é h2 com o fio do ledger.
 */
export function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="mt-20 scroll-mt-6 lg:scroll-mt-20">
      <RuleHeading as="h2" id={`${id}-titulo`}>
        {title}
      </RuleHeading>
      {children}
    </section>
  );
}

/**
 * Ledger termo → detalhe (DefinitionItem), sem numeração: as linhas não são sequência.
 * `children` formata o detalhe; `extra(i)` acrescenta algo abaixo do detalhe da linha i (prints, link).
 */
export function DefinitionList({
  items,
  children,
  extra,
}: {
  items: { term: string; detail: string }[];
  children?: (detail: string) => ReactNode;
  extra?: (index: number) => ReactNode;
}) {
  return (
    <dl className="mt-6 border-b border-linha-700">
      {items.map((it, i) => (
        <div
          key={it.term}
          className="grid gap-x-6 gap-y-1 border-t border-linha-700 py-4 sm:grid-cols-[12rem_minmax(0,1fr)]"
        >
          <dt className="font-semibold text-papel-50">{it.term}</dt>
          <dd className="min-w-0 text-papel-300">
            {children ? children(it.detail) : it.detail}
            {extra?.(i)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
