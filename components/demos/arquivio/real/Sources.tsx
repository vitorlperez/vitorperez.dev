// Adaptado de Document-AI/frontend/app/product/chat-workspace.tsx (SourceDocuments + SourceDocumentRow) @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Igual ao real: título "Fontes", número, FileText, nome, rótulo da ferramenta, 3 linhas e "Ver mais", destaque da
// linha apontada por um [N]. Saem: link "Abrir original" (não há original), selos de Espaço e "Abrir na biblioteca";
// "Perguntar só neste arquivo" fica e preenche o composer.
"use client";

import { ChevronRight, FileText, MessageSquare } from "lucide-react";
import type { CSSProperties } from "react";
import type { ArquivioRealUi } from "@/content/demos/arquivio/types";
import { isHighlighted, type SourceHighlight } from "./highlight";
import { fill, type Source } from "./model";

export function SourceDocuments({
  items,
  ui,
  expanded,
  onToggle,
  rowId,
  highlight,
  onOpen,
  onAskOnly,
}: {
  items: Source[];
  ui: ArquivioRealUi;
  expanded: boolean;
  onToggle: () => void;
  rowId: (number: number) => string;
  highlight: SourceHighlight;
  onOpen: (number: number) => void;
  onAskOnly: (number: number) => void;
}) {
  const s = ui.sources;
  const remaining = Math.max(items.length - 3, 0);
  return (
    <section className="mt-4 border-t border-line pt-3" aria-label={s.sectionLabel}>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.title}</h3>
      <ol>
        {items.slice(0, expanded ? undefined : 3).map((item, index) => {
          const number = index + 1;
          const cited = isHighlighted(highlight, number);
          const name = item.doc.title;
          return (
            <li
              key={item.doc.id}
              id={rowId(number)}
              tabIndex={-1}
              aria-current={cited ? "true" : undefined}
              style={{ "--mo-i": index } as CSSProperties}
              className={`mo-stagger-item source-row${cited ? " is-cited" : ""}`}
            >
              <button type="button" data-source={number} onClick={() => onOpen(number)} aria-label={fill(s.rowLabel, { n: number, name })} title={s.rowTitle} className="source-open">
                <span className="w-5 shrink-0 text-right text-xs font-semibold text-primary">{number}.</span>
                <FileText size={16} className="shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 flex-1 text-xs leading-5 font-medium break-words text-ink">{name}</span>
                <span className="citation-tool">{item.tool}</span>
              </button>
              <span className="source-bridge-actions">
                <button type="button" onClick={() => onAskOnly(number)} aria-label={fill(s.askOnlyLabel, { name })} title={s.askOnly}>
                  <MessageSquare size={14} aria-hidden="true" />
                  <span>{s.askOnly}</span>
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      {remaining > 0 ? (
        <button type="button" onClick={onToggle} aria-expanded={expanded} className="sources-more">
          {expanded ? s.less : fill(remaining === 1 ? s.more.one : s.more.other, { n: remaining })}
          <ChevronRight size={14} className={expanded ? "-rotate-90" : "rotate-90"} aria-hidden="true" />
        </button>
      ) : null}
    </section>
  );
}
