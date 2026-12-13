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

/**
 * Caminho público de uma página num idioma. `path` é o sufixo depois do idioma, com "/" inicial
 * ("" = home do idioma, "/herdr" = case Herdr): langPath("pt") → "/pt", langPath("en", "/herdr") → "/en/herdr".
 */
export const langPath = (lang: Lang, path = "") => `/${lang}${path}`;

/** Inverso de langPath: "/pt/herdr" → "/herdr"; "/pt" e "/pt/" → "". */
const LANG_PREFIX = new RegExp(`^/(?:${LANGS.join("|")})(?=/|$)`);
export const pagePath = (pathname: string) => pathname.replace(LANG_PREFIX, "").replace(/\/+$/, "");

/** hreflang → caminho da MESMA página em cada idioma, com x-default em /en. Usado no <head> e no sitemap. */
export function langAlternates(path = ""): Record<string, string> {
  return {
    ...Object.fromEntries(LANGS.map((l) => [HTML_LANG[l], langPath(l, path)])),
    "x-default": langPath(SEO_DEFAULT_LANG, path),
  };
}

/** Alternates da home (/pt, /en). */
export const LANG_ALTERNATES: Record<string, string> = langAlternates();

/**
 * Página interna (fora da home), ex.: o case Herdr. `path` como em langPath ("/herdr"); `title` e
 * `description` vêm de content/ (ex.: getHerdrCase(lang).meta).
 */
export type PageMeta = { path: string; title: string; description: string };

/** Páginas internas que entram no sitemap (o `path` de cada uma, como em PageMeta). */
export const PAGE_PATHS = ["/herdr"] as const;

/** OG estático por idioma (public/media/og, PNG 1200×630 de scripts/media/og.mjs; sem @vercel/og em runtime), com ?v=<hash>. */
const OG = { width: 1200, height: 630 } as const;
const ogPath = (lang: Lang) => mediaUrl(og, `/media/og/og-${lang}.png`);

/** Locale do Open Graph (formato ll_CC). */
const OG_LOCALE: Record<Lang, string> = { pt: "pt_BR", en: "en_US" };

/** og:* e twitter:* de um idioma. `url` é o og:url (relativo ao metadataBase). */
function social(
  lang: Lang,
  dict: SiteDict,
  url: string,
  { title, description }: { title: string; description: string } = dict.meta,
): Pick<Metadata, "openGraph" | "twitter"> {
  const { ogImageAlt } = dict.meta;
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

/**
 * Metadata de uma página do idioma. Sem `page`: a home (/pt, /en), chamada pelo layout.
 * Com `page`: uma página interna, chamada no generateMetadata dela. O Next mescla a metadata das
 * camadas de forma rasa (o objeto inteiro de `alternates`, `openGraph` e `twitter` da página substitui
 * o do layout), por isso a página devolve tudo: canonical, hreflang, og:url e título próprios.
 * O OG (imagem) é o mesmo da home por enquanto (direcao-v5-case-herdr.md, risco f.9).
 */
export function buildMetadata(lang: Lang, dict: SiteDict, page?: PageMeta): Metadata {
  const path = page?.path ?? "";
  const text = page ? { title: page.title, description: page.description } : dict.meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: text.title,
    description: text.description,
    alternates: {
      canonical: langPath(lang, path),
      languages: langAlternates(path),
    },
    ...social(lang, dict, langPath(lang, path), text),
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
