// Adaptado de Document-AI/frontend/app/product/chat-workspace.tsx (ConversationLibraryWorkspace, AssistantAnswer,
// PendingAnswer) + product/shared-ui.tsx (NewConversationButton) @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Igual ao real: barra com "Nova conversa", log com a pergunta à direita (até 85%) e o bloco "Arquivio · Todas as
// ferramentas" com Sparkles em sage-selected, status de leitura das fontes, resposta revelada palavra a palavra,
// [N] que aponta a linha da fonte (6 s), FONTES, leitor ao lado e estado vazio com sugestões. Saem: api(),
// histórico, tour, salvar/seguir pergunta, ações (copiar, ClickUp), feedback 👍/👎 e o aviso de cobertura.
"use client";

import { Plus, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ArquivioRealUi } from "@/content/demos/arquivio/types";
import { AnswerMarkdown } from "./AnswerMarkdown";
import { useAnswerReveal } from "./answer-reveal";
import { LoadingBlock, SkeletonText, StreamingCaret, TypingIndicator } from "./chat-ui";
import { HIGHLIGHT_MS, citationTarget, nextHighlight, type SourceHighlight } from "./highlight";
import { fill, type Answer } from "./model";
import { SourceReadingStatus } from "./SourceReading";
import { SourceDocuments } from "./Sources";

export type Message =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; tools: string[]; pending: boolean; fresh: boolean; answer: Answer | null };

function AssistantAnswer({ id, answer, animate, ui, onProgress, onOpen, onAskOnly }: { id: string; answer: Answer; animate: boolean; ui: ArquivioRealUi; onProgress: () => void; onOpen: (number: number) => void; onAskOnly: (number: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [highlight, setHighlight] = useState<SourceHighlight>(null);
  // Só a resposta nova puxa o log para baixo; a do estado inicial fica onde está.
  const reveal = useAnswerReveal(answer.text, animate, { onProgress: animate ? onProgress : undefined });
  const rowId = (number: number) => `arq-source-${id}-${number}`;
  // O destaque dura alguns segundos, ou até outro [N] ser escolhido.
  useEffect(() => {
    if (!highlight) return;
    const timer = window.setTimeout(() => setHighlight(null), HIGHLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [highlight]);
  // Um [N] nunca abre nada: só aponta a linha correspondente na lista de fontes desta resposta.
  const pointToSource = (cited: number) => {
    const number = citationTarget(cited, answer.sources.length);
    if (number === null) return;
    setHighlight((current) => nextHighlight(current, number));
    setExpanded((open) => open || number > 3);
    window.requestAnimationFrame(() => {
      const row = document.getElementById(rowId(number));
      if (!row) return;
      row.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
      row.focus({ preventScroll: true });
    });
  };
  const names = answer.sources.map((s) => s.doc.title);
  const pointed = highlight ? answer.sources[highlight.number - 1] : undefined;
  return (
    <>
      {/* Enquanto o texto chega, o leitor de tela recebe a resposta inteira uma vez, não palavra a palavra. */}
      {!reveal.done ? <p className="sr-only">{answer.text}</p> : null}
      <div aria-hidden={reveal.done ? undefined : true} inert={!reveal.done}>
        <AnswerMarkdown text={reveal.text} sourceNames={names} cite={ui.sources.cite} onCite={names.length ? pointToSource : undefined} cursor={<StreamingCaret done={reveal.done} />} />
      </div>
      {highlight && pointed ? (
        <p role="status" aria-live="polite" className="sr-only" key={highlight.nonce}>
          {fill(ui.sources.highlighted, { n: highlight.number, name: pointed.doc.title })}
        </p>
      ) : null}
      {!reveal.done && answer.sources.length > 0 ? (
        <LoadingBlock label={ui.chat.preparingSources} className="answer-sources-loading">
          <SkeletonText lines={Math.min(answer.sources.length, 3) + 1} />
        </LoadingBlock>
      ) : null}
      {reveal.done && answer.sources.length > 0 ? (
        <div className={animate ? "answer-settle" : undefined}>
          <SourceDocuments
            items={answer.sources}
            ui={ui}
            expanded={expanded}
            onToggle={() => setExpanded((open) => !open)}
            rowId={rowId}
            highlight={highlight}
            onOpen={(number) => {
              setHighlight(null);
              onOpen(number);
            }}
            onAskOnly={onAskOnly}
          />
        </div>
      ) : null}
    </>
  );
}

export function Conversation({
  ui,
  messages,
  suggestions,
  busy,
  viewerOpen,
  onNew,
  onSuggest,
  onOpen,
  onAskOnly,
  children,
  composer,
}: {
  ui: ArquivioRealUi;
  messages: Message[];
  suggestions: string[];
  busy: boolean;
  viewerOpen: boolean;
  onNew: () => void;
  onSuggest: (question: string) => void;
  onOpen: (messageId: string, number: number) => void;
  onAskOnly: (messageId: string, number: number) => void;
  /** O leitor (Reader), quando aberto. */
  children?: ReactNode;
  composer: ReactNode;
}) {
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const lastId = messages[messages.length - 1]?.id;
  const firstId = useRef(lastId);
  // Pergunta nova: o log desce até o fim (só ele rola; a página fica parada). O estado inicial
  // (já respondido) fica no topo, com a pergunta à vista, como na imagem de exemplo.
  useEffect(() => {
    const el = log.current;
    if (el && lastId && lastId !== firstId.current && follow.current) el.scrollTop = el.scrollHeight;
  }, [lastId, messages.length]);
  const followReveal = () => {
    const el = log.current;
    if (el && follow.current) el.scrollTop = el.scrollHeight;
  };
  const c = ui.chat;
  return (
    <div className={`workspace-panels${viewerOpen ? " file-viewer-open" : ""}`}>
      <main className="conversation-panel">
        {/* Janela estreita: "Nova conversa" na barra do chat; na larga ele sobe para a casca. */}
        <div className="chat-topbar">
          <button type="button" onClick={onNew} disabled={busy} className="btn btn-secondary btn-sm gap-1.5">
            <Plus size={16} aria-hidden="true" />
            {c.newConversation}
          </button>
        </div>
        <div
          ref={log}
          onScroll={(event) => {
            const el = event.currentTarget;
            follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
          }}
          role="log"
          aria-label={c.logLabel}
          aria-live="polite"
          tabIndex={0}
          className="chat-log"
        >
          {messages.length > 0 ? (
            <div className="chat-column space-y-4">
              {messages.map((message) =>
                message.role === "user" ? (
                  <div key={message.id} className="mo-enter-pop ml-auto max-w-[85%]">
                    <p className="mb-1 text-right text-xs font-medium text-muted-foreground">{c.context}</p>
                    <div className="conversation-question">{message.text}</div>
                  </div>
                ) : (
                  <article key={message.id} className={`conversation-answer${message.fresh || message.pending ? " mo-enter-slide" : ""}`}>
                    <div className="flex items-center gap-2">
                      <span className="grid size-7 place-items-center rounded-lg bg-sage-selected text-primary">
                        <Sparkles size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{c.assistant}</p>
                        <p className="text-xs text-muted-foreground">{c.context}</p>
                      </div>
                    </div>
                    {/* Como no real: a linha aparece ao ler e numa resposta nova; uma conversa restaurada (o
                        estado inicial) não traz as ferramentas e fica sem ela. */}
                    {message.pending || (message.fresh && message.answer && message.answer.sources.length > 0) ? (
                      <SourceReadingStatus tools={message.tools} reading={message.pending} ui={ui} />
                    ) : null}
                    {message.pending ? (
                      <div className="answer-pending" aria-busy="true">
                        <div className="answer-thinking">
                          <TypingIndicator label={c.thinking} />
                          <span aria-hidden="true">{c.thinking}</span>
                        </div>
                        <LoadingBlock label={c.preparing} className="mt-3.5">
                          <SkeletonText lines={3} />
                        </LoadingBlock>
                      </div>
                    ) : message.answer ? (
                      <AssistantAnswer
                        id={message.id}
                        answer={message.answer}
                        animate={message.fresh}
                        ui={ui}
                        onProgress={followReveal}
                        onOpen={(number) => onOpen(message.id, number)}
                        onAskOnly={(number) => onAskOnly(message.id, number)}
                      />
                    ) : null}
                  </article>
                ),
              )}
            </div>
          ) : (
            <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center py-10 text-center">
              <span className="grid size-12 place-items-center rounded-lg bg-sage text-primary">
                <Sparkles size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-ink">{c.emptyTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{c.emptyBody}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {suggestions.map((prompt) => (
                  <button key={prompt} type="button" onClick={() => onSuggest(prompt)} className="suggestion min-h-11 rounded-md border border-line px-3 py-2 text-xs text-muted-foreground">
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {composer}
      </main>
      {children}
    </div>
  );
}
