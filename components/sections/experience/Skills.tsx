import { Disclosure } from "@/components/ui/Disclosure";
import { cx } from "@/components/ui/cx";
import type { SiteDict } from "@/content/site/types";
import type { LedgerStrings } from "./strings";

type SkillsData = NonNullable<SiteDict["experience"]["skills"]>;

/**
 * "Ver especialidades por área" (direcao-v4 §3, esteira X2). Server component, 0 JS: Disclosure
 * nativo com um ledger de definição (área → itens), alinhado à coluna de datas das linhas. Sem
 * numeração: as áreas não são sequência.
 *
 * Item igual a um chip de alguma `stack` vira <a href="#experiencia" data-tec>: o runtime
 * (components/motion/runtime.ts) trata qualquer [data-tec] por delegação, rola até a seção e o
 * Ledger aplica o filtro. Sem JS, o link só leva à seção. Os demais itens são texto simples, sem
 * contorno, para o contorno significar "filtra".
 */
export function Skills({ skills, techs, s }: { skills: SkillsData; techs: ReadonlySet<string>; s: LedgerStrings }) {
  return (
    <Disclosure
      id="experiencia-especialidades"
      summary={skills.label}
      className="mt-6 [&::details-content]:[overflow-clip-margin:0.5rem]"
      contentClassName="pt-3 pb-2"
    >
      <dl className="border-t border-linha-700">
        {skills.groups.map((g) => (
          <div
            key={g.area}
            className="border-b border-linha-700 py-3 md:grid md:grid-cols-[8.5rem_minmax(0,1fr)] md:gap-x-8 md:pl-5"
          >
            <dt className="text-sm font-medium text-papel-300 md:pt-2.5">{g.area}</dt>
            <dd className="mt-2 md:mt-0">
              <ul aria-label={s.skillsArea(g.area)} className="flex flex-wrap gap-x-1.5 gap-y-1.5">
                {g.items.map((item) => {
                  const filters = techs.has(item);
                  return (
                    <li key={item}>
                      {filters ? (
                        <a
                          href="#experiencia"
                          data-tec={item}
                          aria-label={s.skillFilter(item)}
                          className={cx(
                            "inline-flex min-h-11 items-center rounded-control border border-controle-500 px-2.5 text-sm text-papel-300",
                            "transition-colors duration-(--duration-micro) ease-standard hover:border-papel-300 hover:text-papel-50",
                          )}
                        >
                          {item}
                        </a>
                      ) : (
                        <span className="inline-flex min-h-11 items-center px-1 text-sm text-papel-400">{item}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Disclosure>
  );
}
