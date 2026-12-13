import type { HerdrCasePage, SiteDict } from "@/content/site/types";
import type { Lang } from "./config";

// Carregado só no servidor (Server Components / build). Não importar em componentes "use client".
const loaders: Record<Lang, () => Promise<SiteDict>> = {
  pt: () => import("@/content/site/pt").then((m) => m.default),
  en: () => import("@/content/site/en").then((m) => m.default),
};

export async function getDictionary(lang: Lang): Promise<SiteDict> {
  return loaders[lang]();
}

// Texto do case Herdr (/[lang]/herdr, direção v5). Separado do dicionário da home: só a rota do case o carrega.
const herdrLoaders: Record<Lang, () => Promise<HerdrCasePage>> = {
  pt: () => import("@/content/site/pt/herdr").then((m) => m.default),
  en: () => import("@/content/site/en/herdr").then((m) => m.default),
};

export async function getHerdrCase(lang: Lang): Promise<HerdrCasePage> {
  return herdrLoaders[lang]();
}
