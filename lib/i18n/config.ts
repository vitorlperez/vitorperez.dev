export const LANGS = ["pt", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** Idioma padrão (decisão do usuário, 2026-12-04): EN. Fallback da raiz e x-default. */
export const DEFAULT_LANG: Lang = "en";

/** Valor de `<html lang>` e de hreflang por idioma. */
export const HTML_LANG: Record<Lang, string> = { pt: "pt-BR", en: "en" };

/** Chave do localStorage com o idioma escolhido (§7). */
export const LANG_STORAGE_KEY = "lang";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGS as readonly string[]).includes(value);
}

export function otherLang(lang: Lang): Lang {
  return lang === "pt" ? "en" : "pt";
}
