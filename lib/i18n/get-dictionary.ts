import type { SiteDict } from "@/content/site/types";
import type { Lang } from "./config";

// Carregado só no servidor (Server Components / build). Não importar em componentes "use client".
const loaders: Record<Lang, () => Promise<SiteDict>> = {
  pt: () => import("@/content/site/pt").then((m) => m.default),
  en: () => import("@/content/site/en").then((m) => m.default),
};

export async function getDictionary(lang: Lang): Promise<SiteDict> {
  return loaders[lang]();
}
