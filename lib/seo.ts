import type { Metadata } from "next";
import type { SiteDict } from "@/content/site/types";
import { DEFAULT_LANG, HTML_LANG, LANGS, type Lang } from "@/lib/i18n/config";
import { mediaUrl } from "@/lib/media";
import { og } from "@/lib/media-hashes";

/**
 * Esteira E11 (direcao.md §6 Mídia, §7 hreflang). Fonte única da URL pública do site.
 *
 * SITE_URL: CONFIRMAR APÓS O 1º DEPLOY. O domínio decidido é o gratuito da Vercel (*.vercel.app),
 * e o nome exato só existe depois de criar o projeto. Para trocar sem editar código, defina
 * NEXT_PUBLIC_SITE_URL no build (ex.: NEXT_PUBLIC_SITE_URL=https://outro.vercel.app).
 */
const SITE_URL_PLACEHOLDER = "https://vitorperez.vercel.app"; // confirmar após o 1º deploy

export const SITE_URL: string = (process.env.NEXT_PUBLIC_SITE_URL || SITE_URL_PLACEHOLDER).replace(/\/+$/, "");

/** Idioma padrão para buscadores: o mesmo DEFAULT_LANG (EN) da raiz. É o x-default. */
export const SEO_DEFAULT_LANG: Lang = DEFAULT_LANG;

/** Caminho público de cada idioma (rotas estáticas /pt e /en). */
export const langPath = (lang: Lang) => `/${lang}`;

/** hreflang → caminho, com x-default em /en. Usado no <head> e no sitemap. */
export const LANG_ALTERNATES: Record<string, string> = {
  ...Object.fromEntries(LANGS.map((l) => [HTML_LANG[l], langPath(l)])),
  "x-default": langPath(SEO_DEFAULT_LANG),
};

/** OG estático por idioma (public/media/og, PNG 1200×630 de scripts/media/og.mjs; sem @vercel/og em runtime), com ?v=<hash>. */
const OG = { width: 1200, height: 630 } as const;
const ogPath = (lang: Lang) => mediaUrl(og, `/media/og/og-${lang}.png`);

/** Locale do Open Graph (formato ll_CC). */
const OG_LOCALE: Record<Lang, string> = { pt: "pt_BR", en: "en_US" };

/** og:* e twitter:* de um idioma. `url` é o og:url (relativo ao metadataBase). */
function social(lang: Lang, dict: SiteDict, url: string): Pick<Metadata, "openGraph" | "twitter"> {
  const { title, description, ogImageAlt } = dict.meta;
  const image = { url: ogPath(lang), width: OG.width, height: OG.height, alt: ogImageAlt, type: "image/png" };
  return {
    openGraph: {
      type: "website",
      url,
      siteName: dict.hero.name,
      title,
      description,
      locale: OG_LOCALE[lang],
      alternateLocale: LANGS.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function buildMetadata(lang: Lang, dict: SiteDict): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: langPath(lang),
      languages: LANG_ALTERNATES,
    },
    ...social(lang, dict, langPath(lang)),
  };
}

/**
 * Raiz "/": só escolhe o idioma e redireciona, então fica fora do índice (noindex, follow) e sem
 * canonical (canonical + noindex mandam sinais opostos). Mas é a URL mais colada em WhatsApp,
 * Slack e LinkedIn, cujos leitores de prévia não rodam o script: leva o cartão do idioma padrão
 * (EN). O og:url aponta para /en, a página indexável que o cartão representa.
 */
export function buildRootMetadata(dict: SiteDict): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: { languages: LANG_ALTERNATES },
    robots: { index: false, follow: true },
    ...social(SEO_DEFAULT_LANG, dict, langPath(SEO_DEFAULT_LANG)),
  };
}
