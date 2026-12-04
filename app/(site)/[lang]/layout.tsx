import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../../globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import Shell from "@/components/shell";
import { fontVariables } from "@/lib/fonts";
import { HTML_LANG, LANGS, isLang } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildMetadata } from "@/lib/seo";

type Params = Promise<{ lang: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#14110D", // = --color-rio-950 (meta tag não lê CSS vars)
  colorScheme: "dark",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return buildMetadata(lang, await getDictionary(lang));
}

export default async function LangLayout({ children, params }: { children: ReactNode; params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <html lang={HTML_LANG[lang]} className={fontVariables}>
      <body>
        <MotionProvider>
          <Shell dict={dict} lang={lang}>
            {children}
          </Shell>
        </MotionProvider>
      </body>
    </html>
  );
}
