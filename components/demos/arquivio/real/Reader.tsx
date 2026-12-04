// Adaptado de Document-AI/frontend/app/file-viewer.tsx (FileViewerPanel, TextTab, EvidenceTab) @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Igual ao real: cabeçalho "Fonte n" + nome, abas Visualizar/Trecho (setas no tablist), texto em blocos com o trecho
// citado em `.fv-chunk.is-cited` + <mark>, rolagem até o trecho. Saem: pdf.js e docx-preview (pesados), o
// redimensionador, "Abrir original" e o ProviderMark. A coluna é fixa (44%); na janela estreita vira folha
// por cima da conversa, dentro da janela da demo.
"use client";

import { ArrowLeft, FileText, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { ArquivioRealUi } from "@/content/demos/arquivio/types";
import { splitHighlight } from "./highlight";
import { fill, type Source } from "./model";

type TabId = "view" | "snippet";

function Passage({ text, excerpt }: { text: string; excerpt: string }) {
  const parts = splitHighlight(text, excerpt);
  return parts ? (
    <>
      {parts[0]}
      <mark>{parts[1]}</mark>
      {parts[2]}
    </>
  ) : (
    <>{text}</>
  );
}

export function Reader({ source, number, ui, autoFocus, onClose }: { source: Source; number: number; ui: ArquivioRealUi; autoFocus: boolean; onClose: () => void }) {
  const r = ui.reader;
  const [tab, setTab] = useState<TabId>("view");
  const ids = useId();
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const citedIndex = source.passages[0] ?? 0;
  const cited = source.doc.passages[citedIndex] ?? { text: "" };
  const name = source.doc.title;

  // Ao abrir pela pessoa (não no estado inicial), o foco vai para o painel; em qualquer caso o
  // trecho citado entra na área visível do painel (só o painel rola, a página não).
  useEffect(() => {
    if (autoFocus) root.current?.focus({ preventScroll: true });
  }, [autoFocus, source.doc.id, number]);
  useEffect(() => {
    const box = panel.current;
    const mark = box?.querySelector<HTMLElement>(".is-cited");
    if (box && mark) box.scrollTop = Math.max(0, mark.offsetTop - box.offsetTop - 16);
  }, [source.doc.id, number, tab]);

  const tabs: { id: TabId; label: string }[] = [
    { id: "view", label: r.tabView },
    { id: "snippet", label: r.tabSnippet },
  ];
  const tabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = tab === "view" ? "snippet" : "view";
    setTab(next);
    document.getElementById(`${ids}-tab-${next}`)?.focus();
  };

  return (
    <aside
      ref={root}
      tabIndex={-1}
      aria-label={fill(r.label, { n: number, name })}
      className="file-viewer"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <header className="fv-header">
        <button type="button" className="fv-icon-button fv-back" onClick={onClose} aria-label={r.back}>
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <span className="text-primary" aria-hidden="true">
          <FileText size={16} />
        </span>
        <div className="fv-title">
          <p className="fv-kicker">{fill(r.kicker, { n: number })}</p>
          <h2 title={name}>{name}</h2>
        </div>
        <button type="button" className="fv-icon-button fv-close" onClick={onClose} aria-label={r.close}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="fv-tabs" role="tablist" aria-label={r.tabsLabel} onKeyDown={tabKeys}>
        {tabs.map((item) => (
          <button
            key={item.id}
            id={`${ids}-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`${ids}-panel`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div ref={panel} id={`${ids}-panel`} role="tabpanel" aria-labelledby={`${ids}-tab-${tab}`} tabIndex={0} className="fv-panel">
        {tab === "view" ? (
          <div className="fv-text">
            {source.doc.passages.map((p, i) => (
              <div key={i} className={`fv-chunk${i === citedIndex ? " is-cited" : ""}`} aria-current={i === citedIndex ? "true" : undefined}>
                <p>{i === citedIndex ? <Passage text={p.text} excerpt={p.text} /> : p.text}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="fv-evidence">
            <p className="fv-meta">{fill(r.passage, { n: citedIndex + 1 })}</p>
            <p className="fv-passage">
              <Passage text={cited.text} excerpt={cited.text} />
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
