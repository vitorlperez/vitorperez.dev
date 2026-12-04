"use client";

import dynamic from "next/dynamic";
import { DemoLoading, LazyDemo } from "@/components/demo-kit/LazyDemo";
import type { DemoProps } from "@/content/site/types";

// STUB da esteira E1. A posse passa para a esteira dona da demo Arquivio.
// Troque o import abaixo pelo app real desta pasta (ex.: "./ArquivioApp"); mantenha ssr:false e loading.
// Se o app usar Framer, ele embrulha o próprio conteúdo em <MotionProvider> (ver components/motion/index.ts).
const ArquivioApp = dynamic(() => import("@/components/demo-kit/PlaceholderDemo"), {
  ssr: false,
  loading: () => <DemoLoading />,
});

export default function ArquivioDemo({ lang }: DemoProps) {
  return (
    <LazyDemo
      lang={lang}
      trigger="viewport"
      fallback={<p className="text-sm text-papel-400">TODO: fallback estático Arquivio</p>}
    >
      <ArquivioApp lang={lang} name="Arquivio" />
    </LazyDemo>
  );
}
