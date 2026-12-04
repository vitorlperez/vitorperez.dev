"use client";

import dynamic from "next/dynamic";
import { DemoLoading, LazyDemo } from "@/components/demo-kit/LazyDemo";
import type { DemoProps } from "@/content/site/types";

// STUB da esteira E1. A posse passa para a esteira dona da demo Allstacks.
// Troque o import abaixo pelo app real desta pasta (ex.: "./AllstacksApp"); mantenha ssr:false e loading.
// Se o app usar Framer, ele embrulha o próprio conteúdo em <MotionProvider> (ver components/motion/index.ts).
const AllstacksApp = dynamic(() => import("@/components/demo-kit/PlaceholderDemo"), {
  ssr: false,
  loading: () => <DemoLoading />,
});

export default function AllstacksDemo({ lang }: DemoProps) {
  return (
    <LazyDemo
      lang={lang}
      trigger="click"
      fallback={<p className="text-sm text-papel-400">TODO: fallback estático Allstacks</p>}
    >
      <AllstacksApp lang={lang} name="Allstacks" />
    </LazyDemo>
  );
}
