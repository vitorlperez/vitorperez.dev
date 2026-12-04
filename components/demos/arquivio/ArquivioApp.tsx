"use client";

/**
 * Demo do Arquivio (V7, direcao-v2 §4.2): cópia adaptada das telas Conversa e Biblioteca da UI
 * real (components/demos/arquivio/real/, origem em real/SOURCE.md), no tema escuro real. Sem API e
 * sem LLM: as respostas vêm do motor local (./engine.ts) sobre os 8 documentos fictícios.
 * Abre já respondida, igual à imagem de exemplo (pôster): a pergunta 1, as fontes e o leitor no
 * trecho (o leitor só abre de início quando a JANELA tem ≥56rem e ele cabe ao lado da conversa;
 * abaixo disso ele é folha e a demo abre só com a resposta e as fontes).
 * Sem Framer: as animações são CSS + timers, como no produto; RM sem shimmer/stagger/streaming.
 */
import { Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ArquivioDemoData, ArquivioRealUi, DemoDoc } from "@/content/demos/arquivio/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { Composer } from "./real/Composer";
import { Conversation, type Message } from "./real/Conversation";
import { Library } from "./real/Library";
import { askLibrary } from "./engine";
import { answerFor, fill, toolsOf } from "./real/model";
import { Reader } from "./real/Reader";
import { READING_STEP_MS } from "./real/SourceReading";
import { Shell, type ShellTab } from "./real/Shell";
import styles from "./real/arquivio-real.module.css";

export type ArquivioAppProps = { lang: Lang; data: ArquivioDemoData; ui: ArquivioRealUi };

type Viewer = { messageId: string; number: number; byUser: boolean };

/** Largura da janela (não da tela) a partir da qual o leitor fica ao lado da conversa: 56rem, igual ao
 *  `@container arq (min-width: 56rem)` do CSS. */
const SIDE_READER_PX = 56 * 16;

function initialState(data: ArquivioDemoData, ui: ArquivioRealUi, word: string) {
  const question = data.questions[0]?.question ?? "";
  const answer = answerFor(question, data, ui, word, askLibrary);
  const messages: Message[] = [
    { id: "q0", role: "user", text: question },
    { id: "a0", role: "assistant", tools: toolsOf(answer), pending: false, fresh: false, answer },
  ];
  // Começa com o leitor aberto; o efeito de layout abaixo fecha antes da 1ª pintura se a janela for estreita.
  const viewer: Viewer = { messageId: "a0", number: 1, byUser: false };
  return { messages, viewer };
}

export default function ArquivioApp({ lang, data, ui }: ArquivioAppProps) {
  const kit = getUiStrings(lang);
  const word = lang === "pt" ? "fonte" : "source";
  const [initial] = useState(() => initialState(data, ui, word));
  const [tab, setTab] = useState<ShellTab>("chat");
  const [messages, setMessages] = useState<Message[]>(initial.messages);
  const [viewer, setViewer] = useState<Viewer | null>(initial.viewer);
  const [question, setQuestion] = useState("");
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const seq = useRef(1);
  const timer = useRef(0);
  const busy = messages.some((m) => m.role === "assistant" && m.pending);

  // Janela estreita (o leitor seria folha por cima da resposta): abre só com a resposta e as fontes.
  useLayoutEffect(() => {
    const width = rootRef.current?.getBoundingClientRect().width ?? 0;
    if (width < SIDE_READER_PX) setViewer((v) => (v && !v.byUser ? null : v));
  }, []);

  // Foco com o cursor no FIM: "Sobre X: " já vem preenchido e a pergunta é digitada depois dele.
  const focusComposer = () =>
    window.requestAnimationFrame(() => {
      const el = composerRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });

  function ask() {
    const text = question.trim();
    if (!text || busy) return;
    const answer = answerFor(text, data, ui, word, askLibrary);
    const tools = toolsOf(answer);
    const n = seq.current++;
    const assistantId = `a${n}`;
    setMessages((list) => [...list, { id: `q${n}`, role: "user", text }, { id: assistantId, role: "assistant", tools, pending: true, fresh: true, answer: null }]);
    setQuestion("");
    // Leitura simulada: cada ferramenta acende por 760 ms (como o real), no mínimo ~1,5 s. RM: curto.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduced ? 300 : Math.max(1500, Math.max(tools.length, 1) * READING_STEP_MS);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setMessages((list) => list.map((m) => (m.id === assistantId && m.role === "assistant" ? { ...m, pending: false, answer } : m)));
    }, wait);
  }

  function newConversation() {
    window.clearTimeout(timer.current);
    setTab("chat");
    setMessages([]);
    setViewer(null);
    setQuestion("");
    focusComposer();
  }

  function askAbout(doc: DemoDoc) {
    setTab("chat");
    setViewer(null);
    setQuestion(fill(ui.composer.askPrefix, { file: doc.title }));
    focusComposer();
  }

  function closeViewer() {
    const current = viewer;
    setViewer(null);
    // O foco volta para a linha da fonte que abriu o leitor.
    if (current) window.requestAnimationFrame(() => document.querySelector<HTMLElement>(`#arq-source-${current.messageId}-${current.number} button`)?.focus());
  }

  const viewed = viewer ? messages.find((m) => m.id === viewer.messageId) : undefined;
  const source = viewer && viewed?.role === "assistant" ? viewed.answer?.sources[viewer.number - 1] : undefined;

  return (
    <div ref={rootRef} className={styles.root}>
      <Shell
        ui={ui}
        org={data.org}
        fictional={kit.fictional}
        tab={tab}
        onTab={setTab}
        actions={
          <button type="button" onClick={newConversation} disabled={busy} className="shell-new btn btn-secondary btn-sm gap-1.5">
            <Plus size={16} aria-hidden="true" />
            <span className="shell-new-label">{ui.chat.newConversation}</span>
          </button>
        }
      >
        {tab === "chat" ? (
          <Conversation
            ui={ui}
            messages={messages}
            suggestions={data.questions.map((q) => q.question)}
            busy={busy}
            viewerOpen={Boolean(source)}
            onNew={newConversation}
            onSuggest={(prompt) => {
              setQuestion(prompt);
              focusComposer();
            }}
            onOpen={(messageId, number) => setViewer({ messageId, number, byUser: true })}
            onAskOnly={(messageId, number) => {
              const m = messages.find((item) => item.id === messageId);
              const doc = m?.role === "assistant" ? m.answer?.sources[number - 1]?.doc : undefined;
              if (doc) askAbout(doc);
            }}
            composer={<Composer ui={ui} value={question} onChange={setQuestion} onSubmit={ask} busy={busy} textareaRef={composerRef} />}
          >
            {source && viewer ? <Reader key={`${viewer.messageId}-${viewer.number}`} source={source} number={viewer.number} ui={ui} autoFocus={viewer.byUser} onClose={closeViewer} /> : null}
          </Conversation>
        ) : (
          <Library docs={data.docs} ui={ui} onAsk={askAbout} />
        )}
      </Shell>
    </div>
  );
}
