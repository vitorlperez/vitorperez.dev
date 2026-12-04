import type { MetadataRoute } from "next";
import { LANGS } from "@/lib/i18n/config";
import { LANG_ALTERNATES, SITE_URL, SEO_DEFAULT_LANG, langPath } from "@/lib/seo";

// output: 'export' → gerado no build como out/sitemap.xml.
export const dynamic = "force-static";

const abs = (path: string) => `${SITE_URL}${path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(Object.entries(LANG_ALTERNATES).map(([k, v]) => [k, abs(v)]));
  // A raiz "/" só escolhe o idioma (redireciona); fica fora do sitemap. EN primeiro (padrão).
  const ordered = [SEO_DEFAULT_LANG, ...LANGS.filter((l) => l !== SEO_DEFAULT_LANG)];
  return ordered.map((lang) => ({
    url: abs(langPath(lang)),
    changeFrequency: "monthly",
    priority: lang === SEO_DEFAULT_LANG ? 1 : 0.9,
    alternates: { languages },
  }));
}
