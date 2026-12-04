// Adaptado de Document-AI/frontend/app/product/{library-grid.tsx, library-screen.tsx, library-indexing-badge.tsx}
// + library-view.css @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Igual ao real: cabeçalho com caminho/"Resultados para", contagem de itens, alternador Lista/Grade (radiogroup
// com setas), busca por nome, ícone por tipo de arquivo, selo "Indexado" e "Perguntar sobre este arquivo".
// Saem: barra lateral de ferramentas, pastas, tamanhos P/M/G, menu "⋯", reprocessar/remover, Espaços,
// sincronizações e o popover do selo (vira title + texto para leitor de tela). Clicar num documento volta para
// a Conversa com o composer preenchido "Sobre <arquivo>: ".
"use client";

import { CheckCircle2, File, FileSpreadsheet, FileText, FolderOpen, LayoutGrid, List, MessageSquare, Search } from "lucide-react";
import { useId, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { ArquivioRealUi, DemoDoc } from "@/content/demos/arquivio/types";
import { fileKind, matchesName, type FileKind, type LibraryViewMode } from "./library-logic";
import { fill } from "./model";

const KIND_ICON: Record<FileKind, typeof File> = { pdf: FileText, doc: FileText, sheet: FileSpreadsheet, slides: File, image: File, generic: File };

function ViewControls({ mode, onChange, ui }: { mode: LibraryViewMode; onChange: (mode: LibraryViewMode) => void; ui: ArquivioRealUi }) {
  const arrows = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = buttons[(index + (event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : buttons.length - 1)) % buttons.length];
    next?.focus();
    next?.click();
  };
  const l = ui.library;
  return (
    <div className="library-view-controls">
      <div role="radiogroup" aria-label={l.viewLabel} className="library-seg" onKeyDown={arrows}>
        <button type="button" role="radio" aria-checked={mode === "list"} tabIndex={mode === "list" ? 0 : -1} aria-label={l.list} title={l.list} onClick={() => onChange("list")}>
          <List size={16} aria-hidden="true" />
          <span>{l.list}</span>
        </button>
        <button type="button" role="radio" aria-checked={mode === "grid"} tabIndex={mode === "grid" ? 0 : -1} aria-label={l.grid} title={l.grid} onClick={() => onChange("grid")}>
          <LayoutGrid size={16} aria-hidden="true" />
          <span>{l.grid}</span>
        </button>
      </div>
    </div>
  );
}

function IndexingBadge({ name, ui }: { name: string; ui: ArquivioRealUi }) {
  return (
    <span className="library-indexing-badge" title={ui.library.indexedDescription} aria-label={`${name}: ${ui.library.indexed}. ${ui.library.indexedDescription}`} role="img">
      <CheckCircle2 size={12} aria-hidden="true" />
      <span aria-hidden="true">{ui.library.indexed}</span>
    </span>
  );
}

export function Library({ docs, ui, onAsk }: { docs: DemoDoc[]; ui: ArquivioRealUi; onAsk: (doc: DemoDoc) => void }) {
  const l = ui.library;
  const [mode, setMode] = useState<LibraryViewMode>("list");
  const [query, setQuery] = useState("");
  const searchId = useId();
  const term = query.trim();
  const items = docs.filter((doc) => matchesName(doc.title, term) || matchesName(doc.file, term));
  const count = fill(items.length === 1 ? l.items.one : l.items.other, { n: items.length });

  return (
    <div className="library-panel">
      <div className="library-head">
        <p className="min-w-0 flex-1 truncate px-1.5 text-sm font-semibold text-ink" aria-live="polite">
          {term ? fill(l.resultsFor, { q: term }) : l.crumb}
        </p>
        <span className="library-count">{count}</span>
        <ViewControls mode={mode} onChange={setMode} ui={ui} />
      </div>
      <div className="library-search">
        <label htmlFor={searchId} className="sr-only">
          {l.searchLabel}
        </label>
        <Search size={16} aria-hidden="true" />
        <input
          id={searchId}
          type="search"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.preventDefault();
              setQuery("");
            }
          }}
          maxLength={500}
          placeholder={l.searchPlaceholder}
        />
      </div>
      <div className="library-scroll">
        {items.length === 0 ? (
          <div className="library-empty-state" role="status">
            <FolderOpen size={22} className="text-primary" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-ink">{l.emptyTitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">{l.emptyBody}</p>
          </div>
        ) : mode === "list" ? (
          <ul className="library-list-wrap" aria-label={l.listLabel}>
            {items.map((doc, index) => {
              const kind = fileKind(doc.file);
              const Icon = KIND_ICON[kind];
              return (
                <li key={doc.id} style={{ "--mo-i": index } as CSSProperties} className="library-file-row mo-stagger-item" data-kind={kind}>
                  <button type="button" onClick={() => onAsk(doc)} className="library-file-open" aria-label={`${l.ask}: ${doc.title}`} title={l.ask}>
                    <span className="library-row-icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-sm font-medium text-ink">{doc.title}</b>
                    </span>
                    <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">{l.kinds[kind]}</span>
                    <MessageSquare size={16} className="shrink-0 text-primary" aria-hidden="true" />
                  </button>
                  <span className="library-row-indexing">
                    <IndexingBadge name={doc.title} ui={ui} />
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="library-grid" aria-label={l.listLabel}>
            {items.map((doc, index) => {
              const kind = fileKind(doc.file);
              const Icon = KIND_ICON[kind];
              return (
                <li key={doc.id} style={{ "--mo-i": index } as CSSProperties} className="library-card mo-stagger-item" data-kind={kind}>
                  <button type="button" className="library-card-main" onClick={() => onAsk(doc)} aria-label={`${l.ask}: ${doc.title}`} title={l.ask}>
                    <span className="library-card-icon" aria-hidden="true">
                      <Icon size={30} />
                    </span>
                    <span className="library-card-name">{doc.title}</span>
                    <span className="library-card-meta">{l.kinds[kind]}</span>
                  </button>
                  <div className="library-card-indexing">
                    <IndexingBadge name={doc.title} ui={ui} />
                  </div>
                  <span className="library-card-ask" aria-hidden="true">
                    <MessageSquare size={16} />
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
