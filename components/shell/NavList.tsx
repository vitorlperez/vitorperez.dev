"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ComponentProps, CSSProperties } from "react";
import type { SiteDict } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { cx } from "@/components/ui/cx";
import { PAGE_NAV_ID, indexHref, langSwitchHref, sectionTimeline } from "./contract";

/**
 * Lista do índice. O item ativo (aria-current="location", posto pelo scrollspy) ganha o traço
 * ocre — o mesmo sublinhado que marca a seção citada pela caixa de pergunta (§3).
 * M2 (E12-c): onde há scroll-driven animations e sem reduced-motion, o traço vira régua de
 * leitura — trilho inteiro e um preenchimento ocre (`.nav-ruler::after`) na proporção já lida da
 * seção (`--tl` = a view-timeline dela; CSS em globals.css). Sem suporte, o traço binário de hoje.
 * v5-S: client component só pelo useSelectedLayoutSegment — numa página interna (PAGE_NAV_ID) o
 * item dela sai do build com aria-current="page" (funciona sem JS) e o mesmo traço ocre; fora da
 * home a régua M2 fica desligada (ver o comentário no traço).
 */
export function NavList({ items, lang, onNavigate, className }: {
  items: SiteDict["nav"]["items"];
  lang: Lang;
  onNavigate?: () => void;
  className?: string;
}) {
  const segment = useSelectedLayoutSegment();
  const pageId = segment ? PAGE_NAV_ID[segment] : undefined;
  return (
    <ul className={cx("flex flex-col", className)}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={indexHref(lang, item.id, segment)}
            data-spy={item.id}
            aria-current={item.id === pageId ? "page" : undefined}
            onClick={onNavigate}
            className="group flex min-h-11 items-center gap-3 text-papel-400 transition-colors duration-(--duration-micro) ease-standard hover:text-papel-50 aria-[current=location]:text-papel-50 aria-[current=page]:text-papel-50"
          >
            <span
              aria-hidden="true"
              style={segment ? undefined : ({ "--tl": sectionTimeline(item.id) } as CSSProperties)}
              className={cx(
                // Régua só na home: fora dela as seções (e as view-timelines) não existem, e o
                // ::after da régua ficaria cheio em todos os itens. Lá vale o traço binário.
                !segment && "nav-ruler",
                "relative h-0.5 w-6 origin-left scale-x-50 bg-linha-700 transition-[transform,background-color] duration-(--duration-ui) ease-out-expo group-hover:bg-controle-500 group-aria-[current=location]:scale-x-100 group-aria-[current=location]:bg-barro-400 group-aria-[current=page]:scale-x-100 group-aria-[current=page]:bg-barro-400",
              )}
            />
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Link da marca (rail e barra mobile) para a 1ª seção: `#id` na home, `/${lang}#id` nas páginas internas. */
export function IndexLink({ lang, id, ...props }: ComponentProps<"a"> & { lang: Lang; id: string }) {
  return <a {...props} href={indexHref(lang, id, useSelectedLayoutSegment())} />;
}

/**
 * <a> do seletor de idioma (LangSwitch): a mesma página no outro idioma, já no HTML do build
 * (/pt/herdr → /en/herdr). Fica neste módulo para dividir o hook com o índice sem módulo client novo.
 */
export function LangLink({ other, ...props }: ComponentProps<"a"> & { other: string }) {
  const segment = useSelectedLayoutSegment();
  return <a {...props} href={langSwitchHref(other, segment ? `/${segment}` : "")} />;
}
