import type { ReactNode } from "react";
import type { DemoProps } from "@/content/site/types";

/** STUB do contrato E10c ⇄ E10d (§7): mostra a réplica e a legenda até a ilha chegar. */
export default function HarnessDemo({ fallback, caption }: DemoProps & { title: string; fallback: ReactNode; caption: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4">
      {fallback}
      {caption}
    </div>
  );
}
