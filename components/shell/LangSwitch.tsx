import { HTML_LANG, otherLang, type Lang } from "@/lib/i18n/config";
import { cx } from "@/components/ui/cx";

/**
 * Seletor "PT / EN" (§7). Server Component: o link funciona sem JS (vai para a raiz do outro
 * idioma). Com JS, ShellEffects mantém o href com a âncora da seção atual e grava
 * localStorage.lang no clique. Alvo do link ≥ 44×44px.
 */
export function LangSwitch({ lang, ariaLabel, className }: { lang: Lang; ariaLabel: string; className?: string }) {
  const other = otherLang(lang);
  const cell = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm";
  const current = (
    <span key={lang} className={cx(cell, "font-semibold text-papel-50")}>
      {lang.toUpperCase()}
    </span>
  );
  const link = (
    <a
      key={other}
      href={`/${other}`}
      hrefLang={HTML_LANG[other]}
      lang={HTML_LANG[other]}
      aria-label={ariaLabel}
      data-lang-link={other}
      className={cx(
        cell,
        "text-papel-400 transition-colors duration-(--duration-micro) ease-standard hover:bg-rio-800 hover:text-papel-50",
      )}
    >
      {other.toUpperCase()}
    </a>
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
