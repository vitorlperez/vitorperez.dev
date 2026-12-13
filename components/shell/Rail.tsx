import type { SiteDict } from "@/content/site/types";
import { LinkOut } from "@/components/ui/LinkOut";
import { getUiStrings } from "@/lib/i18n/ui";
import type { Lang } from "@/lib/i18n/config";
import { LangSwitch } from "./LangSwitch";
import { sectionTimeline } from "./contract";
import { IndexLink, NavList } from "./NavList";

/** Só ids simples viram seletor e nome de timeline no CSS gerado abaixo. */
const SAFE_ID = /^[a-z][a-z0-9-]*$/;

/**
 * M2 (E12-c): cada seção do índice declara uma view-timeline com nome próprio, e o <body> as
 * expõe (timeline-scope) para o traço do índice, que fica fora delas. Gerado dos ids do índice
 * para não repetir a lista no globals.css; só vale com suporte e sem reduced-motion.
 */
function ReadingTimelines({ ids }: { ids: string[] }) {
  const safe = ids.filter((id) => SAFE_ID.test(id));
  if (!safe.length) return null;
  const css =
    "@supports (animation-timeline: view()) and (timeline-scope: none){@media (prefers-reduced-motion: no-preference){" +
    `body{timeline-scope:${safe.map(sectionTimeline).join(",")}}` +
    safe.map((id) => `#${id}{view-timeline:${sectionTimeline(id)} block}`).join("") +
    "}}";
  // href + precedence: o React 19 iça o <style> para o <head> (e não o duplica).
  return (
    <style href="m2-reading-timelines" precedence="default">
      {css}
    </style>
  );
}

/**
 * Coluna fixa do desktop (≥1024px, §4): nome, cargo, índice com scrollspy, idioma, links.
 * A1 (E12-a): com 7 itens no índice, a pilha de 4 links não cabia em 720px de altura (precisava de
 * 776). Os links vão para uma grade de 2 colunas e, abaixo de 800px de altura, o respiro encolhe;
 * overflow-y-auto é a rede para janelas ainda mais baixas. view-transition-name: rail (M8).
 * M2 (E12-c): régua de leitura no traço de cada item (ReadingTimelines + NavList).
 */
export function Rail({ dict, lang }: { dict: SiteDict; lang: Lang }) {
  const ui = getUiStrings(lang);
  return (
    <aside className="fixed inset-y-0 left-0 z-(--z-rail) hidden w-rail flex-col overflow-y-auto overscroll-contain border-r border-linha-700 bg-rio-900 px-8 py-10 [view-transition-name:rail] lg:flex [@media(700px<height<=800px)]:py-8 [@media(height<=700px)]:py-6">
      <IndexLink lang={lang} id={dict.nav.items[0]?.id ?? "conteudo"} className="inline-flex min-h-11 flex-col justify-center self-start">
        <span className="text-lg font-semibold tracking-tight text-papel-50">{dict.hero.name}</span>
        <span className="text-sm text-balance text-papel-400">{dict.hero.role}</span>
      </IndexLink>

      {/* Rótulo visível sem <h2>: o rail vem antes do <h1> do hero no DOM. */}
      <nav aria-labelledby="rail-indice" className="mt-14 [@media(max-height:800px)]:mt-8">
        <p id="rail-indice" className="mb-2 text-sm text-papel-400">
          {dict.nav.indexLabel}
        </p>
        <NavList items={dict.nav.items} lang={lang} />
        <ReadingTimelines ids={dict.nav.items.map((item) => item.id)} />
      </nav>

      <div className="mt-auto flex flex-col items-start gap-6 pt-6 [@media(max-height:800px)]:gap-4 [@media(max-height:800px)]:pt-4">
        <LangSwitch lang={lang} ariaLabel={dict.nav.langSwitch.ariaLabel} />
        {dict.contact.links.length > 0 && (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {dict.contact.links.map((link) => (
              <li key={link.href}>
                <LinkOut href={link.href} aria-label={link.ariaLabel} newTabLabel={ui.opensNewTab} className="min-h-11 text-papel-400 no-underline hover:text-papel-50">
                  {link.label}
                </LinkOut>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
