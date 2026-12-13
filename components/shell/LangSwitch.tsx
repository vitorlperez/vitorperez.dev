import { HTML_LANG, otherLang, type Lang } from "@/lib/i18n/config";
import { cx } from "@/components/ui/cx";
import { LangLink } from "./NavList";

/**
 * Seletor "PT / EN" (§7). Server Component; só o <a> é client (LangLink, pelo segmento da rota). O link
 * funciona sem JS: o export prerenderiza cada rota, então o HTML já sai com a mesma página no outro
 * idioma (/pt → /en, /pt/herdr → /en/herdr). Com JS, ShellEffects acrescenta a âncora da seção atual e grava
 * localStorage.lang no clique. Alvo do link ≥ 44×44px. O idioma atual fica numa pílula rio-800
 * com view-transition-name lang-thumb: na troca (M8) ela desliza de PT para EN. O outro idioma
 * ganha um fundo rio-800 mais fraco no hover (affordance de link, distinto do atual). Só um LangSwitch
 * é renderizado por vez (rail ≥lg, barra <lg), então o nome não se repete.
 */
export function LangSwitch({ lang, ariaLabel, className }: { lang: Lang; ariaLabel: string; className?: string }) {
  const other = otherLang(lang);
  const cell = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm";
  const current = (
    <span key={lang} className={cx(cell, "bg-rio-800 font-semibold text-papel-50 [view-transition-name:lang-thumb]")}>
      {lang.toUpperCase()}
    </span>
  );
  const link = (
    <LangLink
      key={other}
      other={other}
      hrefLang={HTML_LANG[other]}
      lang={HTML_LANG[other]}
      aria-label={ariaLabel}
      data-lang-link={other}
      className={cx(
        cell,
        "text-papel-400 transition-colors duration-(--duration-micro) ease-standard hover:bg-rio-800/60 hover:text-papel-50",
      )}
    >
      {other.toUpperCase()}
    </LangLink>
  );
  // Ordem fixa PT / EN nos dois idiomas; só o destaque muda.
  const [first, second] = lang === "pt" ? [current, link] : [link, current];
  return (
    <div className={cx("inline-flex items-center rounded-full border border-controle-500", className)}>
      {first}
      <span aria-hidden="true" className="text-sm text-controle-500">
        /
      </span>
      {second}
    </div>
  );
}
