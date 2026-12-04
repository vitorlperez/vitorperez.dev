import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../../globals.css";
import { MOTION_HEAD_SCRIPT } from "@/components/motion/runtime";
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
    // suppressHydrationWarning: o script do <head> grava data-motion/data-arrival no <html> antes da hidratação.
    <html lang={HTML_LANG[lang]} className={fontVariables} suppressHydrationWarning>
      <head>
        {/* M0/M8 (E12-a): síncrono, antes da 1ª pintura. Ver components/motion/runtime.ts. */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_HEAD_SCRIPT }} />
      </head>
      <body>
        <Shell dict={dict} lang={lang}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
