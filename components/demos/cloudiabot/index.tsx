"use client";

import dynamic from "next/dynamic";
import { LazyDemo } from "@/components/demo-kit/LazyDemo";
import type { DemoProps } from "@/content/site/types";
import { getUiStrings } from "@/lib/i18n/ui";

// STUB da esteira E1 — posse transferida para a esteira dona da demo Cloudiabot.
// Troque o import abaixo pelo app real desta pasta (ex.: "./CloudiabotApp"); mantenha ssr:false.
const CloudiabotApp = dynamic(() => import("@/components/demo-kit/PlaceholderDemo"), { ssr: false });

export default function CloudiabotDemo({ lang }: DemoProps) {
  const ui = getUiStrings(lang);
  return (
    <LazyDemo
      trigger="click"
      openLabel={ui.openDemo}
      fallback={<p className="text-sm text-papel-400">TODO: fallback estático Cloudiabot</p>}
    >
      <CloudiabotApp lang={lang} name="Cloudiabot" />
    </LazyDemo>
  );
}
