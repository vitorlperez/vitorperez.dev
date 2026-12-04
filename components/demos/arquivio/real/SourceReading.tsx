// Adaptado de Document-AI/frontend/app/source-reading.tsx @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Igual ao real: as ferramentas da pergunta acendem uma de cada vez (760 ms) enquanto a resposta é preparada e
// assentam como "Fontes consultadas". Mudança: no lugar do ProviderMark (logo de Drive/Notion/OneDrive/ClickUp,
// proibido no site) vai um ícone genérico; o nome da ferramenta segue em texto.
"use client";

import { FileText, Library } from "lucide-react";
import { useEffect, useState } from "react";
import type { ArquivioRealUi } from "@/content/demos/arquivio/types";
import { Shimmer, useReducedMotion } from "./chat-ui";
import { fill } from "./model";

/** Quanto tempo cada ferramenta fica "sendo lida" antes da próxima acender. */
export const READING_STEP_MS = 760;

export function SourceReadingStatus({ tools, reading, ui }: { tools: string[]; reading: boolean; ui: ArquivioRealUi }) {
  const sources = tools.length > 0 ? tools.map((label) => ({ key: label, label, tool: true })) : [{ key: "library", label: ui.reading.library, tool: false }];
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const cycling = reading && !reduced && sources.length > 1;
  useEffect(() => {
    if (!cycling) return;
    const timer = window.setInterval(() => setStep((value) => value + 1), READING_STEP_MS);
    return () => window.clearInterval(timer);
  }, [cycling]);
  const active = reading && !reduced ? step % sources.length : -1;
  const current = sources[Math.max(active, 0)] ?? sources[0]!;
  const r = ui.reading;
  const label = reading
    ? reduced
      ? r.readingReduced
      : sources.length === 1 && !current.tool
        ? r.readingLibrary
        : fill(r.reading, { source: current.label })
    : sources.length === 1
      ? fill(r.consultedOne, { source: current.label })
      : r.consulted;
  return (
    <div className={`source-reading${reading ? " is-reading" : ""}`}>
      <span role="status" className="sr-only">
        {reading ? r.readingReduced : r.consulted}
      </span>
      <span className="source-reading-logos" aria-hidden="true">
        {sources.map((source, index) => (
          <span key={source.key} className={`source-reading-logo${index === active ? " is-active" : ""}`} title={source.label}>
            {source.tool ? <FileText size={16} /> : <Library size={16} />}
          </span>
        ))}
      </span>
      <span key={label} className="source-reading-label" aria-hidden="true">
        {reading ? <Shimmer>{label}</Shimmer> : label}
      </span>
    </div>
  );
}
