"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { DemoLoading, LazyDemo } from "@/components/demo-kit/LazyDemo";
import type { DemoProps } from "@/content/site/types";

// Um chunk por idioma (app compartilhado + dados do idioma). ssr:false: nada disso vai no First Load.
const ArquivioPt = dynamic(() => import("./ArquivioPt"), { ssr: false, loading: () => <DemoLoading /> });
const ArquivioEn = dynamic(() => import("./ArquivioEn"), { ssr: false, loading: () => <DemoLoading /> });

export type ArquivioDemoProps = DemoProps & {
  /** Título da janela (dict.arquivio.demoTitle). */
  title?: string;
  /** Fallback estático renderizado no servidor (ArquivioFallback); é também o HTML sem JS. */
  fallback?: ReactNode;
};

/** Demo do Arquivio (§6.1): monta ao chegar perto da viewport (rootMargin 200px). */
export default function ArquivioDemo({ lang, title = "Arquivio", fallback = null }: ArquivioDemoProps) {
  const App = lang === "pt" ? ArquivioPt : ArquivioEn;
  return (
    <LazyDemo lang={lang} trigger="viewport" rootMargin="200px" fallback={fallback}>
      <App title={title} />
    </LazyDemo>
  );
}
