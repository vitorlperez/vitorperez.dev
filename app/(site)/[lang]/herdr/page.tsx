import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HerdrCaseView from "@/components/sections/herdr-case";
import { LANGS, isLang } from "@/lib/i18n/config";
import { getDictionary, getHerdrCase } from "@/lib/i18n/get-dictionary";
import { buildMetadata } from "@/lib/seo";

type Params = Promise<{ lang: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

// A página devolve a metadata inteira (canonical, hreflang e og:url por caminho): sem isto herdaria a da home.
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const [dict, c] = await Promise.all([getDictionary(lang), getHerdrCase(lang)]);
  return buildMetadata(lang, dict, { path: "/herdr", title: c.meta.title, description: c.meta.description });
}

/** Case Herdr (/pt/herdr, /en/herdr; direcao-v5-case-herdr.md). Estática: sai como out/{lang}/herdr.html. */
export default async function HerdrPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <HerdrCaseView c={await getHerdrCase(lang)} lang={lang} />;
}
