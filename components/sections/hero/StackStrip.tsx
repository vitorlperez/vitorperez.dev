import type { SiteDict } from "@/content/site/types";

/**
 * S1 · faixa de stack (direcao-motion.md §Hero S1). Server Component, sem JS próprio: cada item é
 * um <button data-tec> e o clique delegado do runtime (components/motion/runtime.ts) rola até
 * #experiencia e despacha pa:filter, que o Ledger escuta. Itens = dict.experience.entries[].stack,
 * na mesma ordem do filtro do Ledger (mais usadas primeiro, empate pela 1ª aparição).
 *
 * Duas cópias da trilha (a 2ª aria-hidden + inert) e marquee de -50%. O movimento só existe com
 * o runtime de pé e sem RM (globals.css, bloco E12-b); sem isso a lista quebra em linhas e a
 * cópia some. Pausa no hover e fora da tela (data-offscreen); com foco dentro a trilha volta ao
 * início e a janela rola até o botão focado.
 */
function rankTech(entries: SiteDict["experience"]["entries"]): string[] {
  const count = new Map<string, number>();
  for (const e of entries) for (const t of new Set(e.stack)) count.set(t, (count.get(t) ?? 0) + 1);
  const order = [...count.keys()];
  return order.sort((a, b) => count.get(b)! - count.get(a)! || order.indexOf(a) - order.indexOf(b));
}

const item =
  "stack-strip__item inline-flex min-h-11 shrink-0 cursor-pointer items-center text-lg text-papel-400 " +
  "transition-colors duration-(--duration-micro) ease-standard hover:text-papel-50 focus-visible:text-papel-50";

export default function StackStrip({ experience }: { experience: SiteDict["experience"] }) {
  const techs = rankTech(experience.entries);
  if (techs.length === 0) return null;
  const list = (copy: boolean) => (
    <ul
      className="stack-strip__list flex flex-wrap gap-x-10 gap-y-1"
      {...(copy ? { "aria-hidden": true, inert: true } : {})}
    >
      {techs.map((t) => (
        <li key={t}>
          <button type="button" data-tec={t} className={item} tabIndex={copy ? -1 : undefined}>
            {t}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div role="group" aria-labelledby="pergunte-stack" className="stack-strip col-span-full mt-16 lg:mt-20">
      <p id="pergunte-stack" className="text-sm text-papel-400">
        {experience.filter.label}
      </p>
      <div className="stack-strip__window mt-2">
        <div className="stack-strip__track" data-loop="">
          {list(false)}
          {list(true)}
        </div>
      </div>
    </div>
  );
}
