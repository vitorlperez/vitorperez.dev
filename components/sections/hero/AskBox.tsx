"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { EASE_SPRING, STREAM_MS_PER_WORD, TYPE_MAX_MS, TYPE_MS_PER_CHAR } from "@/components/motion/transitions";
import { ASK_FOCUS_EVENT, ASK_INPUT_ID } from "@/components/shell/contract";
import type { AskEntry, SiteDict } from "@/content/site/types";
import { ask, MAX_QUERY, segment, wordCount, type AskResult } from "@/lib/ask";
import type { BrandId } from "@/lib/brands";
import { goToCitation } from "./cite";

import { ASK_BOX_ID, INTRO_ATTR, INTRO_KEY } from "./intro";

type Strings = SiteDict["hero"]["ask"];

type Props = {
  strings: Strings;
  entries: AskEntry[];
  /** href da citação → território de cor (resolvido no server, para lib/brands não ir ao cliente). */
  citeBrands: Record<string, BrandId>;
};

type Shown = { query: string; result: AskResult };

const chip =
  "inline-flex min-h-11 cursor-pointer items-center rounded-control border border-controle-500 px-3 text-left text-sm text-papel-300 " +
  "transition-colors duration-(--duration-micro) ease-standard hover:border-papel-300 hover:text-papel-50";

const firstQuestion = (strings: Strings) => strings.suggestions[0] ?? "";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** H5 (direcao-motion.md): skeleton "lendo o arquivo" antes do streaming, troca do placeholder. */
const READ_MS = 280;
const PLACEHOLDER_MS = 3500;
const SHAKE: Keyframe[] = [
  { transform: "none" },
  { transform: "translateX(-4px)" },
  { transform: "translateX(4px)" },
  { transform: "translateX(-4px)" },
  { transform: "translateX(4px)" },
  { transform: "none" },
];
const POP: Keyframe[] = [{ transform: "none" }, { transform: "scale(1.06)" }, { transform: "none" }];
/** Pop no campo inteiro (quando a dica "/" não está à vista): 1.06 num campo largo cresceria
 *  ~30px por cima do botão; 1.02 dá o mesmo "toque" sem invadir os vizinhos. */
const POP_FIELD: Keyframe[] = [{ transform: "none" }, { transform: "scale(1.02)" }, { transform: "none" }];

export default function AskBox({ strings, entries, citeBrands }: Props) {
  const citeBrand = (href: string): BrandId | undefined => citeBrands[href];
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
  /** Pergunta sendo "lida" (skeleton por READ_MS); null = fora disso. */
  const [reading, setReading] = useState<string | null>(null);
  /** Citações entram com rise + stagger só quando a resposta foi pedida com movimento. */
  const [citeIn, setCiteIn] = useState(false);
  /** Sem resultado com RM: em vez do shake, a mensagem fica na cor de alerta. */
  const [missed, setMissed] = useState(false);
  /** Placeholder rotativo (aria-hidden): sugestão atual e a que está saindo. */
  const [ph, setPh] = useState<{ cur: number; prev: number | null }>({ cur: 0, prev: null });
  const [focused, setFocused] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const kbdRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const ids = useId();
  const hintId = `${ids}-hint`;
  const answerId = `${ids}-answer`;

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  /**
   * Mostra a resposta; com movimento, ela "chega" palavra a palavra (12ms/palavra). Pedida pela
   * pessoa (read), antes passa READ_MS no skeleton. Sem resultado: shake na moldura (ou, com RM,
   * a mensagem em cor de alerta).
   */
  const show = (q: string, animate: boolean, speak: boolean, read = false) => {
    clearTimers();
    const result = ask(q, entries, strings.suggestions);
    const motion = animate && !reduced();
    const reveal = () => {
      setReading(null);
      setShown({ query: q, result });
      setAnnounce(speak);
      setCiteIn(motion);
      setMissed(result.kind === "none" && animate && !motion);
      if (result.kind === "none" && motion) rootRef.current?.animate?.(SHAKE, { duration: 320, easing: "ease-out" });
      if (!motion || result.kind !== "answer") {
        setStreamed(null);
        return;
      }
      const total = wordCount(segment(result.entry.answer, []));
      setStreamed(0);
      for (let i = 1; i <= total; i++) later(() => setStreamed(i === total ? null : i), i * STREAM_MS_PER_WORD);
    };
    if (motion && read) {
      setReading(q);
      setAnnounce(false);
      later(reveal, READ_MS);
    } else reveal();
  };

  const endIntro = () => rootRef.current?.removeAttribute(INTRO_ATTR);

  const submit = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    endIntro();
    setTyping(false);
    show(trimmed, true, true, true);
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
      if (!reduced()) {
        // Feedback do atalho: na dica "/" quando ela está à vista; senão (campo com texto, ou
        // ponteiro grosso) no próprio campo.
        const kbd = kbdRef.current;
        const target = kbd && kbd.getClientRects().length > 0 ? kbd : input;
        target.animate?.(target === kbd ? POP : POP_FIELD, { duration: 240, easing: EASE_SPRING });
      }
    };
    window.addEventListener(ASK_FOCUS_EVENT, onFocusAsk);
    return () => window.removeEventListener(ASK_FOCUS_EVENT, onFocusAsk);
  }, []);

  // Placeholder rotativo: só ociosa (sem foco, vazia, fora da intro), na tela e com a aba visível.
  // O runtime marca data-offscreen na raiz (data-loop). Com RM fica na 1ª sugestão.
  const phCount = strings.suggestions.length;
  useEffect(() => {
    if (query || typing || focused || phCount < 2 || reduced()) return;
    const id = window.setInterval(() => {
      if (document.hidden || rootRef.current?.hasAttribute("data-offscreen")) return;
      setPh((p) => ({ cur: (p.cur + 1) % phCount, prev: p.cur }));
    }, PLACEHOLDER_MS);
    return () => window.clearInterval(id);
  }, [query, typing, focused, phCount]);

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
  /** Caixa ociosa: o placeholder rotativo (aria-hidden) cobre o placeholder real. */
  const idle = !query && !typing && !focused && phCount > 0;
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
      data-spotlight="focus"
      data-loop=""
      className="group/ask relative w-full max-w-[48rem] rounded-window border border-linha-700 bg-rio-900 shadow-window"
    >
      <form
        role="search"
        aria-label={strings.label}
        className="flex flex-wrap items-center gap-2 border-b border-linha-700 p-2 sm:flex-nowrap sm:p-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(query);
        }}
      >
        <label htmlFor={ASK_INPUT_ID} className="sr-only">
          {strings.label}
        </label>
        {/* Abaixo de sm o campo ocupa a linha toda e "Perguntar" desce: com o botão ao lado, a
            360–390px a pergunta da intro não cabia (EN: 22 caracteres em mono). */}
        <div className="relative flex min-w-0 flex-1 basis-full items-center sm:basis-auto">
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
            onFocus={() => {
              setFocused(true);
              takeOver();
            }}
            onBlur={() => setFocused(false)}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            className={
              "min-h-11 w-full min-w-0 rounded-control border border-controle-500 bg-rio-800 py-2 pr-12 pl-3 font-mono text-base text-ellipsis text-papel-50 placeholder:font-sans placeholder:text-papel-400 transition-colors duration-(--duration-ui) ease-standard focus:border-barro-400 [&::-webkit-search-cancel-button]:hidden" +
              (idle ? " placeholder:text-transparent" : "")
            }
          />
          {idle ? (
            <span aria-hidden="true" className="ask-ph pointer-events-none absolute inset-y-0 right-12 left-px grid items-center overflow-hidden pl-3 text-base text-papel-400">
              {ph.prev !== null ? (
                <span key={`o${ph.prev}-${ph.cur}`} className="ask-ph__out truncate [grid-area:1/1]">
                  {strings.suggestions[ph.prev]}
                </span>
              ) : null}
              <span key={`i${ph.cur}`} className={(ph.prev !== null ? "ask-ph__in " : "") + "truncate [grid-area:1/1]"}>
                {strings.suggestions[ph.cur]}
              </span>
            </span>
          ) : null}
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
              ref={kbdRef}
              aria-hidden="true"
              className="pointer-events-none absolute right-2 hidden min-w-6 items-center justify-center rounded-control border border-linha-700 bg-rio-900 px-1.5 font-mono text-xs text-papel-400 [@media(pointer:fine)]:inline-flex"
            >
              /
            </kbd>
          )}
        </div>
        <button
          type="submit"
          data-sweep="once"
          data-magnetic=""
          className="inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-center rounded-control bg-barro-400 px-4 sm:w-auto text-base font-semibold text-rio-950 transition-colors duration-(--duration-micro) ease-standard hover:bg-barro-300"
        >
          {strings.submit}
        </button>
      </form>

      <div className="px-4 pt-5 pb-4 sm:px-6">
        {/* Durante a intro a área fica invisível mas ocupa a altura da resposta que vai chegar
            (é a resposta da 1ª sugestão, já calculada no server): chips e dica não descem quando
            ela aparece (CLS 0). No streaming, palavras ainda não chegadas ocupam espaço invisíveis. */}
        <div
          id={answerId}
          aria-busy={streaming || typing || reading !== null}
          className={"mb-5 group-data-intro/ask:invisible " + (typing ? "invisible" : "")}
        >
          <p className="font-mono text-sm text-papel-400">
            <span className="sr-only">{strings.label}: </span>
            {reading ?? shown.query}
          </p>
          {/* Reserva de 5 linhas (direcao-v2.md §2.6): na coluna da figura, a caixa não pode
              crescer com a resposta, senão o fio e a figura descem (CLS). */}
          <div className="mt-2 min-h-[5lh] text-md">
          {reading !== null ? (
            <div aria-hidden="true" className="grid gap-2.5 pt-1">
              <span className="ask-skel h-3.5 w-full rounded-[2px]" />
              <span className="ask-skel h-3.5 w-3/5 rounded-[2px]" />
            </div>
          ) : result.kind === "answer" ? (
              <p className="measure text-papel-50" aria-hidden={streaming || undefined}>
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
          ) : (
            <p className={"measure " + (missed ? "text-alerta-300" : "text-papel-50")}>{strings.noMatch}</p>
          )}
          </div>
          {/* Linha das citações sempre presente (min-h-11), com ou sem resposta: nada pula. */}
          {result.kind === "answer" ? (
              <div
                key={shown.query}
                data-cite-in={citeIn && !streaming ? "" : undefined}
                className={
                  "mt-4 flex flex-wrap items-center gap-2 transition-opacity duration-(--duration-ui) " +
                  (streaming ? "invisible opacity-0" : "opacity-100")
                }
              >
                <span className="text-sm text-papel-400">{strings.citationsLabel}</span>
                {result.entry.citations.map((c, i) => (
                  <a
                    key={c.href}
                    href={c.href}
                    style={{ "--i": i } as CSSProperties}
                    onClick={(e) => {
                      if (goToCitation(c.href)) e.preventDefault();
                    }}
                    data-brand={citeBrand(c.href)}
                    className={
                      "ask-cite inline-flex min-h-11 items-center gap-2 rounded-control border px-3 text-sm text-barro-400 hover:text-barro-300 " +
                      // Território de empresa (§1.3): ponto de 6px no tom dela e borda neutra.
                      (citeBrand(c.href) ? "border-controle-500 hover:border-papel-300" : "border-barro-400/60 hover:border-barro-300")
                    }
                  >
                    {citeBrand(c.href) ? <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brand" /> : null}
                    {c.label}
                  </a>
                ))}
              </div>
          ) : (
            <div aria-hidden="true" className="mt-4 min-h-11" />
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
