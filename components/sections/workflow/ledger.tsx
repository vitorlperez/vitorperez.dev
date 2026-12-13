import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui/cx";

/** Peças de ledger compartilhadas pelos blocos da seção #fluxo (Server Components). */

export const row = (i: number) => ({ "data-reveal": "row", style: { "--i": i } as CSSProperties });

/**
 * M4 sem JS: passar o ponteiro numa linha esmaece as vizinhas para papel-400 (AA sobre rio-950),
 * só por cor (nunca opacity). `ledger` fica para o runtime do E12.
 */
export const fadeSiblings = cx(
  "ledger",
  "[&>*_:is(dt,dd,p,span)]:transition-colors [&>*_:is(dt,dd,p,span)]:duration-(--duration-ui) [&>*_:is(dt,dd,p,span)]:ease-standard",
  "[@media(hover:hover)]:[&:has(>:hover)>:not(:hover)_:is(dt,dd,p,span)]:text-papel-400",
);

/** Subtítulo de bloco: nome + fio até a borda (o "Herdr ────" do layout). */
export function RuleHeading({ id, as: Tag = "h3", children }: { id?: string; as?: "h2" | "h3" | "h4"; children: ReactNode }) {
  return (
    <Tag
      id={id}
      className={cx(
        "flex items-center gap-4 font-semibold tracking-tight text-papel-50 [font-stretch:92%]",
        Tag === "h2" ? "text-2xl" : Tag === "h3" ? "text-xl" : "text-md",
        id && "scroll-mt-6 lg:scroll-mt-20",
      )}
    >
      {/* min-w-0: o título quebra em vez de empurrar o fio para fora da tela (320 px, v3b). */}
      <span className="min-w-0">{children}</span>
      <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-linha-700" />
    </Tag>
  );
}
