import { TechIcon } from "@/components/ui/TechIcon";
import type { SiteDict } from "@/content/site/types";

/**
 * S1 · faixa de stack (direcao-motion.md §Hero S1). Server Component, sem JS próprio: cada item é
 * um <a href="#experiencia" data-tec> (sem JS, a âncora leva à seção) e o clique delegado do
 * runtime (components/motion/runtime.ts) rola até #experiencia e despacha pa:filter, que o
 * Ledger escuta. Itens = dict.experience.entries[].stack, na mesma ordem do filtro do Ledger
 * (mais usadas primeiro, empate pela 1ª aparição), cortada nas STRIP_MAX primeiras: as de 2+ empresas
 * vêm antes e o resto completa a trilha (o hero tem teto de palavras; a lista inteira fica no filtro do
 * Ledger e nos chips de cada linha). 16 itens ainda passam de 1440px, o que o marquee de -50% precisa.
 *
 * Duas cópias da trilha (a 2ª aria-hidden, de <span> clicáveis e não focáveis) e marquee de
 * -50%. O movimento só existe com o runtime de pé e sem RM (globals.css, bloco E12-b); sem
 * isso a lista quebra em linhas e a cópia some. Pausa sem mudar de posição no hover e fora da
 * tela (data-offscreen no wrapper: a trilha tem ~6700px e nunca passaria do limiar do IO). O
 * foco deixado por um clique de mouse não pausa (senão a faixa congelaria). Só com foco de
 * teclado (:focus-visible) a trilha volta ao início e a janela rola até o item focado: pausada
 * no meio da volta, os primeiros itens ficariam à esquerda da janela, fora do alcance da rolagem.
 */
/** Âncora de fallback sem JS (com JS o runtime rola até lá e despacha pa:filter). */
const FILTER_TARGET = "experiencia";
/** Itens na faixa do hero (teto de palavras do hero, direção v4 / A1). */
const STRIP_MAX = 16;

function rankTech(entries: SiteDict["experience"]["entries"]): string[] {
  const count = new Map<string, number>();
  for (const e of entries) for (const t of new Set(e.stack)) count.set(t, (count.get(t) ?? 0) + 1);
  const order = [...count.keys()];
  return order.sort((a, b) => count.get(b)! - count.get(a)! || order.indexOf(a) - order.indexOf(b));
}

const item =
  "stack-strip__item inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-[0.4em] text-lg text-papel-400 " +
  "transition-colors duration-(--duration-micro) ease-standard hover:text-papel-50 focus-visible:text-papel-50";

export default function StackStrip({ experience }: { experience: SiteDict["experience"] }) {
  const techs = rankTech(experience.entries).slice(0, STRIP_MAX);
  if (techs.length === 0) return null;
  const list = (copy: boolean) => (
    <ul
      className="stack-strip__list flex flex-wrap gap-x-10 gap-y-1"
      {...(copy ? { "aria-hidden": true } : {})}
    >
      {techs.map((t) => (
        <li key={t}>
          {copy ? (
            // Cópia: clicável (o delegado lê data-tec), mas sem foco nem leitor de tela. Não é
            // inert: inert não recebe clique, e no fim de cada volta os itens visíveis são estes.
            <span data-tec={t} className={item}>
              <TechIcon name={t} />
              {t}
            </span>
          ) : (
            <a href={`#${FILTER_TARGET}`} data-tec={t} className={item}>
              <TechIcon name={t} />
              {t}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <div role="group" aria-labelledby="pergunte-stack" data-loop="" className="stack-strip col-span-full mt-16 lg:mt-20">
      <p id="pergunte-stack" className="text-sm text-papel-400">
        {experience.filter.label}
      </p>
      <div className="stack-strip__window mt-2">
        <div className="stack-strip__track">
          {list(false)}
          {list(true)}
        </div>
      </div>
    </div>
  );
}
