import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import { DEFAULT_LANG, HTML_LANG } from "@/lib/i18n/config";
import { LANG_ALTERNATES, SITE_URL } from "@/lib/seo";

// A raiz só escolhe o idioma e redireciona: fica fora do índice (noindex) e sem canonical próprio
// (canonical + noindex mandam sinais opostos). hreflang absoluto, com x-default em /en (lib/seo.ts).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Vitor Perez",
  alternates: { languages: LANG_ALTERNATES },
  robots: { index: false, follow: true },
};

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
