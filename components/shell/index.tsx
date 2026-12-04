import type { ReactNode } from "react";
import type { SiteDict } from "@/content/site/types";
import { HTML_LANG, otherLang, type Lang } from "@/lib/i18n/config";

export type ShellProps = {
  dict: SiteDict;
  lang: Lang;
  children: ReactNode;
};

// STUB da esteira E1 — posse transferida para E3 (Rail, MobileBar, IndexSheet, LangSwitch,
// Scrollspy, SkipLink, Footer, atalho "/"). Mantém a assinatura `Shell({ dict, lang, children })`.
export default function Shell({ dict, lang, children }: ShellProps) {
  const other = otherLang(lang);
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        {dict.nav.skipToContent}
      </a>
      <header className="mx-auto flex max-w-column items-center justify-between px-4 py-4">
        <span className="font-semibold">{dict.hero.name}</span>
        {/* <a> e não next/link: troca de idioma é navegação de rota (§3) e poupa 3,3 KB gz do First Load. */}
        <a href={`/${other}`} hrefLang={HTML_LANG[other]} aria-label={dict.nav.langSwitch.ariaLabel} className="text-sm text-papel-400 hover:text-papel-50">
          {other.toUpperCase()}
        </a>
      </header>
      <main id="conteudo" className="mx-auto max-w-column px-4">
        {children}
      </main>
    </>
  );
}
