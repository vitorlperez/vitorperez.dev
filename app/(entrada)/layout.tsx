import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Vitor Perez",
  alternates: {
    canonical: "/",
    languages: { "pt-BR": "/pt", en: "/en", "x-default": "/" },
  },
};

export const viewport: Viewport = {
  themeColor: "#14110D", // = --color-rio-950
  colorScheme: "dark",
};

// Root layout próprio da entrada "/" (route group). Sem Shell e sem Framer Motion: só redireciona.
export default function EntradaLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
