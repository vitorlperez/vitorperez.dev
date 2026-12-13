import type { MetadataRoute } from "next";
import { LANGS } from "@/lib/i18n/config";
import { PAGE_PATHS, SITE_URL, SEO_DEFAULT_LANG, langAlternates, langPath } from "@/lib/seo";

// output: 'export' → gerado no build como out/sitemap.xml.
export const dynamic = "force-static";

const abs = (path: string) => `${SITE_URL}${path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  // A raiz "/" só escolhe o idioma (redireciona); fica fora do sitemap. EN primeiro (padrão).
  const ordered = [SEO_DEFAULT_LANG, ...LANGS.filter((l) => l !== SEO_DEFAULT_LANG)];
  // Home de cada idioma, depois as páginas internas (case Herdr), cada uma com o hreflang da própria página.
  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    ...PAGE_PATHS.map((path) => ({ path, priority: 0.8 })),
  ];
  return pages.flatMap(({ path, priority }) => {
    const languages = Object.fromEntries(Object.entries(langAlternates(path)).map(([k, v]) => [k, abs(v)]));
    return ordered.map((lang) => ({
      url: abs(langPath(lang, path)),
      changeFrequency: "monthly" as const,
      priority: lang === SEO_DEFAULT_LANG ? priority : Math.round((priority - 0.1) * 10) / 10,
      alternates: { languages },
    }));
  });
}
