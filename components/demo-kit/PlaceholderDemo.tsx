"use client";

import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { DemoFrame } from "./DemoFrame";

/** Demo provisória usada pelos stubs de components/demos/* até a esteira dona entregar. */
export default function PlaceholderDemo({ lang, name }: { lang: Lang; name: string }) {
  const ui = getUiStrings(lang);
  return (
    <DemoFrame title={name} fictionalLabel={ui.fictional}>
      <p className="text-sm text-papel-400">TODO: demo {name}</p>
    </DemoFrame>
  );
}
