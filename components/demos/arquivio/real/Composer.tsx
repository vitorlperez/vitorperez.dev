// Adaptado de Document-AI/frontend/app/{mention-composer.tsx, question-scope.tsx} + o <form> do composer em
// product/chat-workspace.tsx @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Igual ao real: caixa com textarea (Enter envia, Shift+Enter quebra linha), barra com o seletor de escopo à
// esquerda, contador a partir de 800/1000 e o botão "Enviar" primário. Mudanças: sem popover de @menção, e o
// seletor "Ferramentas · Todas" fica só visual (desabilitado, com title "Na demo, todas as fontes").
"use client";

import { ChevronDown, Send, Wrench } from "lucide-react";
import { useState, type FormEvent, type RefObject } from "react";
import type { ArquivioRealUi } from "@/content/demos/arquivio/types";

const MAX = 1000;
const COUNTER_FROM = 800;

export function Composer({ ui, value, onChange, onSubmit, busy, textareaRef }: { ui: ArquivioRealUi; value: string; onChange: (value: string) => void; onSubmit: () => void; busy: boolean; textareaRef: RefObject<HTMLTextAreaElement | null> }) {
  const c = ui.composer;
  // Placeholder curto na janela estreita, como o real (isMobile). Lido uma vez: a demo só monta no cliente.
  const [narrow] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!busy && value.trim()) onSubmit();
  };
  return (
    <form onSubmit={submit} className="conversation-composer">
      <div className="composer-box">
        <textarea
          ref={textareaRef}
          aria-label={c.label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          maxLength={MAX}
          rows={2}
          placeholder={narrow ? c.placeholderNarrow : c.placeholder}
        />
        <div className="composer-toolbar">
          <button type="button" className="question-scope-trigger" aria-label={c.scopeLabel} title={c.scopeTitle} disabled>
            <Wrench size={14} aria-hidden="true" />
            <span aria-hidden="true">{c.scopeKind}</span>
            <span className="question-scope-value" aria-hidden="true">
              {c.scopeValue}
            </span>
            <ChevronDown size={12} aria-hidden="true" />
          </button>
          <div className="flex shrink-0 items-center gap-2">
            {value.length >= COUNTER_FROM ? (
              <span className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
                {value.length}/{MAX}
              </span>
            ) : null}
            <button
              disabled={!value.trim() || busy}
              aria-label={busy ? c.waitingLabel : c.send}
              aria-busy={busy}
              className="btn btn-primary composer-send"
            >
              <Send size={16} aria-hidden="true" />
              <span className="composer-send-label">{busy ? c.waiting : c.send}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
