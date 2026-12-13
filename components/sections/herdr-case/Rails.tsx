import { Lock } from "lucide-react";
import { cx } from "@/components/ui/cx";
import type { HerdrCasePage, HerdrRail } from "@/content/site/types";

type RailsText = HerdrCasePage["harnesses"]["rails"];

/**
 * Dois trilhos de esteira (direcao-v5-case-herdr.md c.3): HTML <ol> + CSS, para o texto traduzir e o
 * leitor de tela ler na ordem. A diferença entre os harnesses nunca é só cor: o portão do plano leva
 * cadeado + o texto do content (rails.lock) logo abaixo, e o "teste humano" é a própria etapa
 * escrita, com borda tracejada. Em telas estreitas (375) as etapas quebram linha em vez de rolar,
 * e os fios entre elas somem (case.css), para nenhuma linha começar com um fio solto.
 */
export function Rails({ rails }: { rails: RailsText }) {
  return (
    <div className="mt-10">
      <h3 className="font-semibold text-papel-50">{rails.title}</h3>
      <div className="case-rails mt-4 grid gap-6">
        <Rail rail={rails.space} lock={rails.lock} id="trilho-space" />
        <Rail rail={rails.platform} lock={rails.lock} id="trilho-platform" />
      </div>
    </div>
  );
}

function Rail({ rail, lock, id }: { rail: HerdrRail; lock: string; id: string }) {
  return (
    <div>
      <p id={id} className="text-sm text-papel-400">
        {rail.name}
      </p>
      <ol aria-labelledby={id} className="case-rail mt-2">
        {rail.stages.map((s) => (
          <li key={s.label}>
            <span className="flex flex-col items-center">
              <span
                className={cx(
                  "inline-flex min-h-8 items-center gap-1.5 rounded-control border px-2.5 py-1 text-sm whitespace-nowrap",
                  s.human
                    ? "border-dashed border-barro-400 font-medium text-papel-50"
                    : s.lock
                      ? "border-papel-400 bg-rio-800 text-papel-50"
                      : "border-linha-700 bg-rio-900 text-papel-300",
                )}
              >
                {s.lock ? <Lock aria-hidden="true" strokeWidth={2} className="size-3.5 shrink-0" /> : null}
                {s.label}
              </span>
              {/* O portão do plano em texto (não só o ícone): fica sob a etapa para o trilho caber numa linha. */}
              {s.lock ? <span className="mt-1 text-xs text-papel-300">{lock}</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
