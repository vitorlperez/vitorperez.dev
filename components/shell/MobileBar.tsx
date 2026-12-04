import type { SiteDict } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { IndexSheetTrigger } from "./IndexSheetTrigger";
import { LangSwitch } from "./LangSwitch";

/**
 * Barra fina sticky do mobile (<1024px, §4). Também reserva o espaço dela na rolagem por
 * âncora: `[html:has(&)]:scroll-pt-*` aplica scroll-padding-top no <html> só enquanto
 * a barra existe, sem tocar no globals.css.
 */
export function MobileBar({ dict, lang }: { dict: SiteDict; lang: Lang }) {
  const ui = getUiStrings(lang);
  return (
    <header
      data-shell-inert
      className="sticky top-0 z-(--z-rail) flex h-14 items-center justify-between gap-2 border-b border-linha-700 bg-rio-950/95 pr-2 pl-4 backdrop-blur-sm max-lg:[html:has(&)]:scroll-pt-16 lg:hidden"
    >
      <a href={`#${dict.nav.items[0]?.id ?? "conteudo"}`} className="inline-flex min-h-11 items-center truncate font-semibold tracking-tight">
        {dict.hero.name}
      </a>
      <div className="flex shrink-0 items-center gap-1">
        <LangSwitch lang={lang} ariaLabel={dict.nav.langSwitch.ariaLabel} />
        <IndexSheetTrigger
          items={dict.nav.items}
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
