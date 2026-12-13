import type { SiteDict } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { IndexSheetTrigger } from "./IndexSheetTrigger";
import { LangSwitch } from "./LangSwitch";
import { IndexLink } from "./NavList";

/**
 * Barra fina do mobile (<1024px, §4). Também reserva o espaço dela na rolagem por âncora:
 * `[html:has(&)]:scroll-pt-*` aplica scroll-padding-top no <html> só enquanto a barra existe.
 *
 * `fixed`, não `sticky` (A2, E12-a): com scroll-padding-top de 4rem, a barra sticky fica "dentro"
 * da faixa encoberta, então focar o seletor de idioma (teclado, ou um clique sintético) rolava a
 * página ~424px para cima antes da navegação, o scrollspy marcava a seção anterior e /en#<id>
 * aterrissava uma seção antes. Elemento fixed não é rolado para a vista. O Shell reserva os 3.5rem
 * (pt-14) no fluxo. view-transition-name: a barra não pisca na troca de idioma (M8).
 */
export function MobileBar({ dict, lang }: { dict: SiteDict; lang: Lang }) {
  const ui = getUiStrings(lang);
  return (
    <header
      data-shell-inert
      className="fixed inset-x-0 top-0 z-(--z-rail) flex h-14 [view-transition-name:topbar] items-center justify-between gap-2 border-b border-linha-700 bg-rio-950/95 pr-2 pl-4 backdrop-blur-sm max-lg:[html:has(&)]:scroll-pt-16 lg:hidden"
    >
      <IndexLink lang={lang} id={dict.nav.items[0]?.id ?? "conteudo"} className="inline-flex min-h-11 items-center truncate font-semibold tracking-tight">
        {dict.hero.name}
      </IndexLink>
      <div className="flex shrink-0 items-center gap-1">
        <LangSwitch lang={lang} ariaLabel={dict.nav.langSwitch.ariaLabel} />
        <IndexSheetTrigger
          items={dict.nav.items}
          lang={lang}
          label={dict.nav.indexLabel}
          openLabel={dict.nav.openIndex}
          closeLabel={dict.nav.closeIndex}
          loadingLabel={ui.indexLoading}
          errorLabel={ui.indexLoadError}
          retryLabel={ui.retry}
        />
      </div>
    </header>
  );
}
