import type { ReactNode } from "react";
import { cx } from "@/components/ui/cx";

/** Peças de ledger compartilhadas pelos blocos da seção #fluxo (Server Components). */

/** Subtítulo de bloco: nome + fio até a borda (o "Herdr ────" do layout). */
export function RuleHeading({ id, as: Tag = "h3", children }: { id?: string; as?: "h3" | "h4"; children: ReactNode }) {
  return (
    <Tag
      id={id}
      className={cx(
        "flex items-center gap-4 font-semibold tracking-tight text-papel-50 [font-stretch:92%]",
        Tag === "h3" ? "text-xl" : "text-md",
        id && "scroll-mt-6 lg:scroll-mt-20",
      )}
    >
      {/* min-w-0: o título quebra em vez de empurrar o fio para fora da tela (320 px, v3b). */}
      <span className="min-w-0">{children}</span>
      <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-linha-700" />
    </Tag>
  );
}
