import type { Lang } from "./config";

/**
 * Rótulos de interface do kit (demo-kit, ui) usados dentro de ilhas "use client".
 * Ficam aqui, fora do SiteDict, para não arrastar o dicionário inteiro para o First Load.
 * Não são fatos sobre o Vitor — fatos ficam em content/site/.
 */
export const UI_STRINGS = {
  pt: {
    fictional: "Dados fictícios",
    reset: "Reiniciar demo",
    openDemo: "Abrir demo",
    loadingDemo: "Carregando demo…",
    demoError: "A demo não carregou. Recarregue a página para tentar de novo.",
    copy: "Copiar",
    copied: "Copiado",
    copyFailed: "Não foi possível copiar",
    opensNewTab: "(abre em nova aba)",
  },
  en: {
    fictional: "Fictional data",
    reset: "Reset demo",
    openDemo: "Open demo",
    loadingDemo: "Loading demo…",
    demoError: "The demo didn't load. Reload the page to try again.",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Couldn't copy",
    opensNewTab: "(opens in a new tab)",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type UiStrings = (typeof UI_STRINGS)[Lang];

export function getUiStrings(lang: Lang): UiStrings {
  return UI_STRINGS[lang];
}
