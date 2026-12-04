import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import { DEFAULT_LANG, HTML_LANG } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildRootMetadata } from "@/lib/seo";

// Raiz: noindex, sem canonical, hreflang absoluto e o cartão OG/Twitter do idioma padrão (lib/seo.ts).
export async function generateMetadata(): Promise<Metadata> {
  return buildRootMetadata(await getDictionary(DEFAULT_LANG));
}

export const viewport: Viewport = {
  themeColor: "#14110D", // = --color-rio-950
  colorScheme: "dark",
};

// Root layout próprio da entrada "/" (route group). Sem Shell e sem Framer Motion: só redireciona.
export default function EntradaLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={HTML_LANG[DEFAULT_LANG]} className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
