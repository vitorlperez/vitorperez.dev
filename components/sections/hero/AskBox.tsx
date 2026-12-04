"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { STREAM_MS_PER_WORD, TYPE_MAX_MS, TYPE_MS_PER_CHAR } from "@/components/motion/transitions";
import { ASK_FOCUS_EVENT, ASK_INPUT_ID } from "@/components/shell/contract";
import type { AskEntry, SiteDict } from "@/content/site/types";
import { ask, MAX_QUERY, segment, wordCount, type AskResult } from "@/lib/ask";
import { goToCitation } from "./cite";
import { ASK_BOX_ID, INTRO_ATTR, INTRO_KEY } from "./intro";

type Strings = SiteDict["hero"]["ask"];

type Props = {
  strings: Strings;
  entries: AskEntry[];
};

type Shown = { query: string; result: AskResult };

const chip =
  "inline-flex min-h-11 cursor-pointer items-center rounded-control border border-controle-500 px-3 text-left text-sm text-papel-300 " +
  "transition-colors duration-(--duration-micro) ease-standard hover:border-papel-300 hover:text-papel-50";

const firstQuestion = (strings: Strings) => strings.suggestions[0] ?? "";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function AskBox({ strings, entries }: Props) {
  const initialQuery = firstQuestion(strings);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState<Shown>(() => ({
    query: initialQuery,
    result: ask(initialQuery, entries, strings.suggestions),
  }));
  /** Palavras já visíveis durante o "streaming"; null = resposta inteira. */
  const [streamed, setStreamed] = useState<number | null>(null);
  /** Intro digitando: a área de resposta recolhe (sem bloco vazio). */
  const [typing, setTyping] = useState(false);
  /** Só respostas pedidas (Enter/sugestão) vão para o aria-live; a intro não fala sozinha. */
  const [announce, setAnnounce] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const ids = useId();
  const hintId = `${ids}-hint`;
  const answerId = `${ids}-answer`;

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  /** Mostra a resposta; com movimento, ela "chega" palavra a palavra (12ms/palavra). */
  const show = (q: string, animate: boolean, speak: boolean) => {
    clearTimers();
    const result = ask(q, entries, strings.suggestions);
    setShown({ query: q, result });
    setAnnounce(speak);
    if (!animate || result.kind !== "answer" || reduced()) {
      setStreamed(null);
      return;
    }
    const total = wordCount(segment(result.entry.answer, []));
    setStreamed(0);
    for (let i = 1; i <= total; i++) later(() => setStreamed(i === total ? null : i), i * STREAM_MS_PER_WORD);
  };

  const endIntro = () => rootRef.current?.removeAttribute(INTRO_ATTR);

  const submit = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    endIntro();
    setTyping(false);
    show(trimmed, true, true);
  };

  // Timers de qualquer origem (intro, streaming) morrem no unmount (ex.: troca PT/EN).
  useEffect(() => clearTimers, []);

  // Intro 1× por visitante: digita a 1ª sugestão e a resposta chega. O script inline do hero
  // já decidiu (localStorage + reduced-motion) antes da pintura e marcou a caixa com
  // data-intro. O sinal só é consumido quando a intro termina ou é interrompida, então o
  // efeito pode rodar 2× (StrictMode: efeito → cleanup → efeito) e recomeçar do zero.
  useEffect(() => {
    const root = rootRef.current;
    if (!root?.hasAttribute(INTRO_ATTR)) return;
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* storage bloqueado: a intro roda nesta visita e pronto */
    }
    const text = initialQuery;
    const perChar = Math.min(TYPE_MS_PER_CHAR, TYPE_MAX_MS / Math.max(text.length, 1));
    setTyping(true);
    setQuery("");
    for (let i = 1; i <= text.length; i++) later(() => setQuery(text.slice(0, i)), 300 + i * perChar);
    later(() => {
      endIntro();
      setTyping(false);
      show(text, true, false);
    }, 300 + text.length * perChar + 220);
    return () => {
      clearTimers();
      setTyping(false);
      setStreamed(null);
    };
    // roda só na montagem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Atalho "/" do shell (contrato em components/shell/contract.ts): o hero cuida do foco.
  useEffect(() => {
    const onFocusAsk = (e: Event) => {
      const input = inputRef.current;
      if (!input) return;
      e.preventDefault();
      input.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
      input.focus({ preventScroll: true });
      input.select();
    };
    window.addEventListener(ASK_FOCUS_EVENT, onFocusAsk);
    return () => window.removeEventListener(ASK_FOCUS_EVENT, onFocusAsk);
  }, []);

  /** Interrompe a intro se a pessoa começar a interagir: a resposta pronta volta. */
  const takeOver = () => {
    if (!typing) return;
    clearTimers();
    endIntro();
    setTyping(false);
    setQuery("");
    setStreamed(null);
  };

  const suggestionButtons = () =>
    Array.from(suggestionsRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (query) {
        e.preventDefault();
        setQuery("");
      } else inputRef.current?.blur();
    } else if (e.key === "ArrowDown") {
      const first = suggestionButtons()[0];
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const onSuggestionKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = suggestionButtons();
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let next: HTMLElement | undefined;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = buttons[(i + 1) % buttons.length];
    else if (e.key === "ArrowLeft") next = buttons[(i - 1 + buttons.length) % buttons.length];
    else if (e.key === "ArrowUp") next = i === 0 ? (inputRef.current ?? undefined) : buttons[i - 1];
    else if (e.key === "Home") next = buttons[0];
    else if (e.key === "End") next = buttons[buttons.length - 1];
    else if (e.key === "Escape") next = inputRef.current ?? undefined;
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };

  const pick = (q: string) => {
    clearTimers();
    setQuery(q);
    submit(q);
  };

  const { result } = shown;
  const streaming = streamed !== null;
  const segments = result.kind === "answer" ? segment(result.entry.answer, result.terms) : [];
  const caretAt = streaming ? segments.findIndex((s) => s.word >= (streamed ?? 0)) : -1;
  const suggestionList =
    result.kind === "none" ? result.suggestions.map((s) => s.question) : strings.suggestions;
  const liveText =
    !announce || streaming || typing
      ? ""
      : result.kind === "answer"
        ? `${result.entry.answer} ${strings.citationsLabel}: ${result.entry.citations.map((c) => c.label).join(", ")}.`
        : `${strings.noMatch} ${suggestionList.join(" · ")}`;

  return (
    <div
      ref={rootRef}
      id={ASK_BOX_ID}
      suppressHydrationWarning
      className="group/ask w-full max-w-[48rem] rounded-window border border-linha-700 bg-rio-900 shadow-window"
    >
      <form
        role="search"
        aria-label={strings.label}
        className="flex items-center gap-2 border-b border-linha-700 p-2 sm:p-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(query);
        }}
      >
        <label htmlFor={ASK_INPUT_ID} className="sr-only">
          {strings.label}
        </label>
        <div className="relative flex min-w-0 flex-1 items-center">
          <input
            ref={inputRef}
            id={ASK_INPUT_ID}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            maxLength={MAX_QUERY}
            value={query}
            placeholder={strings.placeholder}
            aria-describedby={hintId}
            aria-controls={answerId}
            readOnly={typing}
            onPointerDown={takeOver}
            onFocus={takeOver}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            className="min-h-11 w-full min-w-0 rounded-control border border-controle-500 bg-rio-800 py-2 pr-12 pl-3 font-mono text-base text-papel-50 placeholder:font-sans placeholder:text-papel-400 focus-visible:border-barro-400 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && !typing ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label={strings.clear}
              className="absolute right-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-control text-papel-400 transition-colors duration-(--duration-micro) hover:text-papel-50"
            >
              <X aria-hidden="true" size={18} strokeWidth={1.75} />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-2 hidden min-w-6 items-center justify-center rounded-control border border-linha-700 bg-rio-900 px-1.5 font-mono text-xs text-papel-400 [@media(pointer:fine)]:inline-flex"
            >
              /
            </kbd>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-control bg-barro-400 px-4 text-base font-semibold text-rio-950 transition-colors duration-(--duration-micro) ease-standard hover:bg-barro-300"
        >
          {strings.submit}
        </button>
      </form>

      <div className="px-4 pt-5 pb-4 sm:px-6">
        {/* Durante a intro a área recolhe: a caixa fica compacta (input + sugestões) e a
            resposta abre de uma vez, já com a altura final (palavras ainda não chegadas
            ocupam espaço invisíveis), então nada treme durante o streaming. */}
        <div
          id={answerId}
          aria-busy={streaming || typing}
          className={"mb-5 group-data-intro/ask:hidden " + (typing ? "hidden" : "")}
        >
          <p className="font-mono text-sm text-papel-400">
            <span className="sr-only">{strings.label}: </span>
            {shown.query}
          </p>
          {result.kind === "answer" ? (
            <>
              <p className="measure mt-2 text-md text-papel-50" aria-hidden={streaming || undefined}>
                {segments.map((s, i) => {
                  const pending = streaming && s.word >= (streamed ?? 0) ? "invisible" : "";
                  // Caret onde a resposta está "chegando"; largura 0 para não reflowar o texto.
                  const caret =
                    streaming && i === caretAt ? (
                      <span key={`c${i}`} aria-hidden="true" className="relative inline-block w-0 align-baseline">
                        <span className="absolute -top-[0.95em] left-0.5 h-[1.1em] w-[0.5ch] animate-caret bg-barro-400" />
                      </span>
                    ) : null;
                  const node = s.hit ? (
                    <mark key={i} className={"rounded-[2px] bg-marca-900 px-0.5 text-papel-50 " + pending}>
                      {s.text}
                    </mark>
                  ) : (
                    <span key={i} className={pending || undefined}>
                      {s.text}
                    </span>
                  );
                  return caret ? [caret, node] : node;
                })}
              </p>
              <div
                className={
                  "mt-4 flex flex-wrap items-center gap-2 transition-opacity duration-(--duration-ui) " +
                  (streaming ? "invisible opacity-0" : "opacity-100")
                }
              >
                <span className="text-sm text-papel-400">{strings.citationsLabel}</span>
                {result.entry.citations.map((c) => (
                  <a
                    key={c.href}
                    href={c.href}
                    onClick={(e) => {
                      if (goToCitation(c.href)) e.preventDefault();
                    }}
                    className="inline-flex min-h-11 items-center rounded-control border border-barro-400/60 px-3 text-sm text-barro-400 transition-colors duration-(--duration-micro) hover:border-barro-300 hover:text-barro-300"
                  >
                    {c.label}
                  </a>
                ))}
              </div>
            </>
          ) : (
            <p className="measure mt-2 text-md text-papel-50">{strings.noMatch}</p>
          )}
        </div>

        <div
          ref={suggestionsRef}
          role="group"
          aria-label={result.kind === "none" ? strings.noMatch : strings.label}
          onKeyDown={onSuggestionKey}
          className="flex flex-wrap gap-2"
        >
          {suggestionList.map((s) => (
            <button key={s} type="button" onClick={() => pick(s)} className={chip}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <p id={hintId} className="border-t border-linha-700 px-4 py-3 text-xs text-papel-400 sm:px-6">
        {strings.disclaimer}
        <span className="hidden [@media(pointer:fine)]:inline"> · {strings.shortcutHint}</span>
      </p>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {liveText}
      </p>
    </div>
  );
}
