import type { Metadata } from "next";
import type { SiteDict } from "@/content/site/types";
import { HTML_LANG, type Lang } from "@/lib/i18n/config";

// STUB da esteira E1 — posse transferida para E11 (OG por idioma, metadataBase, sitemap).
export function buildMetadata(lang: Lang, dict: SiteDict): Metadata {
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: { [HTML_LANG.pt]: "/pt", [HTML_LANG.en]: "/en", "x-default": "/" },
    },
  };
}
