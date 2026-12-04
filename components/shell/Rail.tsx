import type { SiteDict } from "@/content/site/types";
import { LinkOut } from "@/components/ui/LinkOut";
import { getUiStrings } from "@/lib/i18n/ui";
import type { Lang } from "@/lib/i18n/config";
import { LangSwitch } from "./LangSwitch";
import { NavList } from "./NavList";

/** Coluna fixa do desktop (≥1024px, §4): nome, cargo, índice com scrollspy, idioma, links. */
export function Rail({ dict, lang }: { dict: SiteDict; lang: Lang }) {
  const ui = getUiStrings(lang);
  return (
    <aside className="fixed inset-y-0 left-0 z-(--z-rail) hidden w-rail flex-col border-r border-linha-700 bg-rio-900 px-8 py-10 lg:flex">
      <a href={`#${dict.nav.items[0]?.id ?? "conteudo"}`} className="inline-flex min-h-11 flex-col justify-center self-start">
        <span className="text-lg font-semibold tracking-tight text-papel-50">{dict.hero.name}</span>
        <span className="text-sm text-balance text-papel-400">{dict.hero.role}</span>
      </a>

      {/* Rótulo visível sem <h2>: o rail vem antes do <h1> do hero no DOM. */}
      <nav aria-labelledby="rail-indice" className="mt-14">
        <p id="rail-indice" className="mb-2 text-sm text-papel-400">
          {dict.nav.indexLabel}
        </p>
        <NavList items={dict.nav.items} />
      </nav>

      <div className="mt-auto flex flex-col items-start gap-6">
        <LangSwitch lang={lang} ariaLabel={dict.nav.langSwitch.ariaLabel} />
        {dict.contact.links.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm">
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
