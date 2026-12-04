"use client";

import { m } from "framer-motion";
import { ArrowLeft, Check, FileText, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { DemoFrame } from "@/components/demo-kit/DemoFrame";
import { ResetButton } from "@/components/demo-kit/ResetButton";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { transitions } from "@/components/motion/transitions";
import { buttonClasses } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import type { ArquivioDemoData, PassageRef } from "@/content/demos/arquivio/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";
import { askLibrary, countLabel, displayTerm, highlight, search, type SearchMode, type SearchOutcome } from "./engine";

type Tab = "search" | "ask";
type Viewer = { docId: string; passage: number };

export type ArquivioAppProps = { lang: Lang; title: string; data: ArquivioDemoData };

const chip =
  "inline-flex min-h-11 cursor-pointer items-center rounded-control border border-controle-500 px-3 text-left text-sm text-papel-300 " +
  "transition-colors duration-(--duration-micro) ease-standard hover:border-papel-300 hover:text-papel-50";

const input =
  "min-h-11 w-full min-w-0 rounded-control border border-controle-500 bg-rio-950 px-3 font-mono text-sm text-papel-50 " +
  "placeholder:font-sans placeholder:text-papel-400 hover:border-papel-300";

/** Texto com marca-texto nos termos encontrados (marca-900, §2.1). */
function Marked({ text, outcome, data }: { text: string; outcome: SearchOutcome | null; data: ArquivioDemoData }) {
  if (!outcome) return <>{text}</>;
  return (
    <>
      {highlight(text, outcome, data).map((piece, i) =>
        piece.hit ? (
          <mark key={i} className="rounded-[2px] bg-marca-900 px-0.5 text-papel-50">
            {piece.text}
          </mark>
        ) : (
          <span key={i}>{piece.text}</span>
        ),
      )}
    </>
  );
}

export default function ArquivioApp({ lang, title, data }: ArquivioAppProps) {
  const { ui } = data;
  const kit = getUiStrings(lang);
  const uid = useId();

  const [tab, setTab] = useState<Tab>("search");
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [mode, setMode] = useState<SearchMode>("text");
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [viewer, setViewer] = useState<Viewer | null>(null);

  /** Chave estável (data-ret) do botão que abriu o documento: o painel é remontado ao fechar. */
  const returnFocus = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const viewerHeading = useRef<HTMLHeadingElement>(null);
  const markedPassage = useRef<HTMLParagraphElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ search: null, ask: null });

  const outcomes = useMemo(() => {
    if (!submitted) return null;
    return { text: search(submitted, "text", data), semantic: search(submitted, "semantic", data) };
  }, [submitted, data]);
  const outcome = outcomes ? outcomes[mode] : null;
  const answer = useMemo(() => (asked ? askLibrary(asked, data) : null), [asked, data]);

  const totalPassages = data.docs.reduce((n, d) => n + d.passages.length, 0);
  const docById = (id: string) => data.docs.find((d) => d.id === id);

  // Passos do painel "Como funciona aqui": sincroniza e indexa já rodaram; busca/responde acendem com a ação.
  const current = tab === "ask" && answer ? 3 : tab === "search" && submitted ? 2 : -1;

  useEffect(() => {
    if (!viewer) return;
    viewerHeading.current?.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    markedPassage.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [viewer]);

  function runSearch(q: string) {
    const clean = q.trim();
    setQuery(q);
    setSubmitted(clean ? clean : null);
  }

  function runAsk(q: string) {
    const clean = q.trim();
    setQuestion(q);
    setAsked(clean ? clean : null);
  }

  function openDoc(ref: PassageRef, from: HTMLElement) {
    returnFocus.current = from.dataset.ret ?? null;
    setViewer({ docId: ref[0], passage: ref[1] });
  }

  function closeDoc() {
    setViewer(null);
    const key = returnFocus.current;
    returnFocus.current = null;
    // Depois do re-render: procura o gatilho no painel remontado; senão, a aba ativa.
    requestAnimationFrame(() => {
      const root = rootRef.current;
      const target =
        (key ? root?.querySelector<HTMLElement>(`[data-ret="${CSS.escape(key)}"]`) : null) ??
        tabRefs.current[tab];
      target?.focus();
    });
  }

  function reset() {
    setTab("search");
    setQuery("");
    setSubmitted(null);
    setMode("text");
    setQuestion("");
    setAsked(null);
    setViewer(null);
    returnFocus.current = null;
    requestAnimationFrame(() => searchInput.current?.focus());
  }

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next: Tab = e.key === "Home" ? "search" : e.key === "End" ? "ask" : tab === "search" ? "ask" : "search";
    setTab(next);
    setViewer(null);
    tabRefs.current[next]?.focus();
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "search", label: ui.tabSearch },
    { id: "ask", label: ui.tabAsk },
  ];

  const viewerDoc = viewer ? docById(viewer.docId) : null;

  let panel: ReactNode;
  if (viewer && viewerDoc) {
    // Documento aberto com o trecho em marca-texto.
    panel = (
      <div
        role="region"
        aria-label={ui.viewerLabel}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            closeDoc();
          }
        }}
      >
        <button type="button" onClick={closeDoc} className={buttonClasses("ghost", "sm", "-ml-3")}>
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {ui.backToResults}
        </button>
        <h3 ref={viewerHeading} tabIndex={-1} className="mt-3 text-lg font-semibold text-papel-50">
          {viewerDoc.title}
        </h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-papel-400">
          <span className="font-mono text-xs">{viewerDoc.file}</span>
          <span>{data.sources[viewerDoc.source]}</span>
        </p>
        <div className="mt-4 space-y-3 border-t border-linha-700 pt-4">
          {viewerDoc.passages.map((p, i) => {
            const target = i === viewer.passage;
            return (
              <p
                key={i}
                ref={target ? markedPassage : undefined}
                className={cx(
                  "border-l-2 py-1 pl-3 text-base",
                  target
                    ? "border-barro-400 bg-marca-900 text-papel-50"
                    : "border-transparent text-papel-300",
                )}
              >
                {target ? <span className="sr-only">{ui.passageLabel}: </span> : null}
                {p.text}
              </p>
            );
          })}
        </div>
      </div>
    );
  } else if (tab === "search") {
    panel = (
      <div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
        >
          <label htmlFor={`${uid}-q`} className="block text-sm text-papel-300">
            {ui.searchLabel}
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              ref={searchInput}
              id={`${uid}-q`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  runSearch("");
                }
              }}
              placeholder={ui.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className={input}
            />
            <button type="submit" className={buttonClasses("secondary", "sm", "min-w-11 shrink-0")}>
              <Search aria-hidden="true" className="size-4" strokeWidth={1.75} />
              <span className="max-sm:sr-only">{ui.submitSearch}</span>
            </button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span id={`${uid}-sug`} className="text-sm text-papel-400">
            {ui.suggestionsLabel}
          </span>
          <ul aria-labelledby={`${uid}-sug`} className="flex flex-wrap gap-2">
            {data.searchSuggestions.map((s) => (
              <li key={s}>
                <button type="button" className={chip} onClick={() => runSearch(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm text-papel-300">{ui.modeLabel}</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {(["text", "semantic"] as const).map((md) => {
              const n = outcomes ? outcomes[md].results.length : null;
              const on = mode === md;
              return (
                <label
                  key={md}
                  className={cx(
                    "flex min-h-11 cursor-pointer flex-col justify-center rounded-control border px-3 py-2 transition-colors duration-(--duration-micro) ease-standard",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-barro-400",
                    on ? "border-barro-400 bg-marca-900" : "border-controle-500 hover:border-papel-300",
                  )}
                >
                  <input
                    type="radio"
                    name={`${uid}-mode`}
                    value={md}
                    checked={on}
                    onChange={() => setMode(md)}
                    className="sr-only"
                  />
                  <span className="font-semibold text-papel-50">{md === "text" ? ui.modeText : ui.modeSemantic}</span>
                  {/* Sobre o fundo marca-900 o papel-400 cai para 4:1; ativo usa papel-300 (≥ 7:1). */}
                  <span className={cx("text-xs", on ? "text-papel-300" : "text-papel-400")}>
                    {md === "text" ? ui.modeTextHint : ui.modeSemanticHint}
                  </span>
                  {/* Linha própria e altura fixa: os dois cartões não mudam de altura ao contar. */}
                  <span aria-hidden={n === null} className="mt-1 block min-h-5 text-sm tabular-nums text-papel-50">
                    {n !== null ? countLabel(n, ui.resultsCount) : ""}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <p className="mt-2 text-xs text-papel-400">{ui.semanticNote}</p>

        <div aria-live="polite" className="mt-5">
          {outcome ? (
            <SearchResults
              outcome={outcome}
              data={data}
              query={submitted ?? ""}
              onOpen={openDoc}
              onSwitch={() => setMode("semantic")}
            />
          ) : (
            <Library data={data} totalPassages={totalPassages} onOpen={openDoc} />
          )}
        </div>
      </div>
    );
  } else {
    panel = (
      <div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAsk(question);
          }}
        >
          <label htmlFor={`${uid}-a`} className="block text-sm text-papel-300">
            {ui.askLabel}
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id={`${uid}-a`}
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && question) {
                  e.preventDefault();
                  runAsk("");
                }
              }}
              placeholder={ui.askPlaceholder}
              autoComplete="off"
              className={input}
            />
            <button type="submit" className={buttonClasses("secondary", "sm", "shrink-0")}>
              {ui.submitAsk}
            </button>
          </div>
        </form>
        <ul aria-label={ui.suggestionsLabel} className="mt-3 flex flex-wrap gap-2">
          {data.questions.map((q) => (
            <li key={q.question}>
              <button type="button" className={chip} onClick={() => runAsk(q.question)}>
                {q.question}
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite" className="mt-5">
          {asked && answer ? (
            <AnswerView asked={asked} answer={answer} data={data} onOpen={openDoc} onAsk={runAsk} />
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <MotionProvider features="animation">
      <DemoFrame title={title} fictionalLabel={kit.fictional} actions={<ResetButton label={kit.reset} onReset={reset} />}>
        <div ref={rootRef} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-8">
          <div className="min-w-0">
            <div role="tablist" aria-label={ui.tabsLabel} className="flex gap-1 border-b border-linha-700">
              {tabs.map((t) => {
                const on = tab === t.id;
                return (
                  <button
                    key={t.id}
                    ref={(el) => {
                      tabRefs.current[t.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${uid}-tab-${t.id}`}
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    tabIndex={on ? 0 : -1}
                    onKeyDown={onTabKey}
                    onClick={() => {
                      setTab(t.id);
                      setViewer(null);
                    }}
                    className={cx(
                      "relative -mb-px min-h-11 cursor-pointer px-3 text-sm font-medium transition-colors duration-(--duration-micro)",
                      on ? "text-papel-50" : "text-papel-400 hover:text-papel-50",
                    )}
                  >
                    {t.label}
                    {/* Sublinhado em CSS (transform), sem layoutId: cabe em domAnimation (_vercel.md). */}
                    <span
                      aria-hidden="true"
                      className={cx(
                        "absolute inset-x-0 bottom-0 h-0.5 origin-center bg-barro-400 transition-transform duration-(--duration-ui) ease-out-expo",
                        on ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </button>
                );
              })}
            </div>
            <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${tab}`} className="pt-5">
              {panel}
            </div>
          </div>

          <Steps data={data} current={current} uid={uid} />
        </div>
      </DemoFrame>
    </MotionProvider>
  );
}

function SearchResults({
  outcome,
  query,
  data,
  onOpen,
  onSwitch,
}: {
  outcome: SearchOutcome;
  query: string;
  data: ArquivioDemoData;
  onOpen: (ref: PassageRef, from: HTMLElement) => void;
  onSwitch: () => void;
}) {
  const { ui } = data;
  const reason =
    outcome.mode === "text" ? (
      outcome.terms.length ? (
        <>
          {ui.textReason.split("{terms}")[0]}
          <span className="font-mono text-xs text-papel-300">{outcome.terms.map((t) => displayTerm(query, t)).join(" + ")}</span>
        </>
      ) : null
    ) : outcome.concepts.length ? (
      <>
        {ui.semanticReason}{" "}
        {outcome.concepts.map((c, i) => (
          <span key={c.concept} className="whitespace-nowrap">
            {i > 0 ? ", " : null}
            <span className="font-mono text-xs text-papel-300">{displayTerm(query, c.term)}</span>
            <span aria-hidden="true"> → </span>
            <span className="sr-only"> </span>
            <span className="rounded-[2px] bg-marca-900 px-1 text-papel-50">{c.label}</span>
          </span>
        ))}
      </>
    ) : null;

  return (
    <div>
      <p className="text-sm font-medium text-papel-50">
        {outcome.mode === "text" ? ui.modeText : ui.modeSemantic}: {countLabel(outcome.results.length, ui.resultsCount)}
      </p>
      {reason ? <p className="mt-1 text-sm text-papel-400">{reason}</p> : null}

      {outcome.results.length === 0 ? (
        <div className="mt-4 rounded-control border border-dashed border-linha-700 p-4">
          <p className="text-sm text-papel-300">
            {outcome.mode === "text" ? ui.noTextResults : ui.noSemanticResults}
          </p>
          {outcome.mode === "text" ? (
            <button type="button" onClick={onSwitch} className={buttonClasses("secondary", "sm", "mt-3")}>
              {ui.modeSemantic}
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-linha-700 border-y border-linha-700">
          {outcome.results.map((r) => {
            const best = r.passages[0];
            const text = best ? r.doc.passages[best.index]?.text : undefined;
            if (!best || text === undefined) return null;
            const more = r.passages.length - 1;
            return (
              <m.li
                key={r.doc.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={transitions.ui}
              >
                <button
                  type="button"
                  data-ret={`r-${r.doc.id}`}
                  onClick={(e) => onOpen([r.doc.id, best.index], e.currentTarget)}
                  className="group block w-full cursor-pointer py-3 text-left transition-colors duration-(--duration-micro) hover:bg-rio-900"
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-semibold text-papel-50 group-hover:text-barro-300">{r.doc.title}</span>
                    <span className="text-xs text-papel-400">{data.sources[r.doc.source]}</span>
                  </span>
                  <span className="mt-1 block text-sm text-papel-300">
                    <Marked text={text} outcome={outcome} data={data} />
                  </span>
                  {more > 0 ? (
                    <span className="mt-1 block text-xs text-papel-400">
                      {countLabel(more, ui.morePassages)}
                    </span>
                  ) : null}
                  <span className="sr-only">. {ui.openDoc}</span>
                </button>
              </m.li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Library({
  data,
  totalPassages,
  onOpen,
}: {
  data: ArquivioDemoData;
  totalPassages: number;
  onOpen: (ref: PassageRef, from: HTMLElement) => void;
}) {
  const { ui } = data;
  return (
    <div>
      <p className="text-sm font-medium text-papel-50">
        {ui.libraryTitle}: {data.org}
      </p>
      <p className="mt-1 text-sm text-papel-400">
        {ui.libraryMeta.replace("{docs}", String(data.docs.length)).replace("{passages}", String(totalPassages))}
      </p>
      <ul className="mt-3 grid gap-x-4 border-t border-linha-700 sm:grid-cols-2">
        {data.docs.map((d) => (
          <li key={d.id} className="border-b border-linha-700">
            <button
              type="button"
              data-ret={`l-${d.id}`}
              onClick={(e) => onOpen([d.id, 0], e.currentTarget)}
              className="flex min-h-11 w-full cursor-pointer items-center gap-2 py-2 text-left text-sm text-papel-300 transition-colors duration-(--duration-micro) hover:text-papel-50"
            >
              <FileText aria-hidden="true" className="size-4 shrink-0 text-papel-400" strokeWidth={1.75} />
              <span className="min-w-0 flex-1 truncate">{d.title}</span>
              <span className="shrink-0 text-xs text-papel-400">{data.sources[d.source]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AnswerView({
  asked,
  answer,
  data,
  onOpen,
  onAsk,
}: {
  asked: string;
  answer: ReturnType<typeof askLibrary>;
  data: ArquivioDemoData;
  onOpen: (ref: PassageRef, from: HTMLElement) => void;
  onAsk: (q: string) => void;
}) {
  const { ui } = data;
  if (answer.kind === "none") {
    return (
      <div className="rounded-control border border-dashed border-linha-700 p-4">
        <p className="font-mono text-sm text-papel-300">{asked}</p>
        <p className="mt-2 text-sm text-papel-300">{ui.noAnswer}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {data.questions.slice(0, 2).map((q) => (
            <li key={q.question}>
              <button type="button" className={chip} onClick={() => onAsk(q.question)}>
                {q.question}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const passage = ([docId, i]: PassageRef) => data.docs.find((d) => d.id === docId)?.passages[i]?.text ?? "";
  const docTitle = (docId: string) => data.docs.find((d) => d.id === docId)?.title ?? docId;

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transitions.reveal}>
      <p className="font-mono text-sm text-papel-400">{asked}</p>
      <h3 className="sr-only">{ui.answerLabel}</h3>
      {answer.kind === "prewritten" ? (
        <p className="mt-2 text-md text-papel-50">
          {answer.answer}{" "}
          {answer.citations.map((ref, i) => (
            // Marcadores só visuais; as citações clicáveis (alvo ≥ 44px) ficam na lista "Fontes".
            <sup key={i} aria-hidden="true" className="ml-0.5 text-xs tabular-nums text-barro-400">
              {i + 1}
            </sup>
          ))}
        </p>
      ) : (
        <>
          <p className="mt-2 text-base text-papel-300">{ui.composedIntro}</p>
          <ul className="mt-2 space-y-2">
            {answer.citations.map((ref, i) => (
              <li key={i} className="border-l-2 border-barro-400 pl-3 text-base text-papel-50">
                <Marked text={passage(ref)} outcome={answer.search} data={data} />
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-4 text-sm text-papel-400">{ui.citationsLabel}</p>
      <ol className="mt-1 space-y-1">
        {answer.citations.map((ref, i) => (
          <li key={i}>
            <button
              type="button"
              data-ret={`c-${i}`}
              onClick={(e) => onOpen(ref, e.currentTarget)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-left text-sm text-papel-300 underline decoration-controle-500 underline-offset-4 transition-colors duration-(--duration-micro) hover:text-barro-300 hover:decoration-barro-300"
            >
              <span className="tabular-nums text-barro-400">{i + 1}</span>
              <span>
                {docTitle(ref[0])}, {ui.passageLabel.toLowerCase()} {ref[1] + 1}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-papel-400">{ui.answerNote}</p>
    </m.div>
  );
}

function Steps({ data, current, uid }: { data: ArquivioDemoData; current: number; uid: string }) {
  const { ui } = data;
  return (
    <aside aria-labelledby={`${uid}-steps`} className="border-linha-700 max-lg:order-first max-lg:border-b max-lg:pb-4 lg:border-l lg:pl-6">
      <h3 id={`${uid}-steps`} className="text-sm font-medium text-papel-300">
        {ui.stepsTitle}
      </h3>
      <ol className="mt-3 grid grid-cols-4 gap-2 lg:grid-cols-1 lg:gap-4">
        {ui.steps.map((s, i) => {
          const done = i < 2 || (current >= 0 && i < current);
          const now = i === current;
          return (
            <li key={s.title} aria-current={now ? "step" : undefined} className="relative">
              {/* Destaque do passo atual em CSS (opacidade + escala), sem layoutId. */}
              <span
                aria-hidden="true"
                className={cx(
                  "absolute -inset-1.5 rounded-control border border-barro-400 bg-marca-900 transition-[opacity,transform] duration-(--duration-ui) ease-out-expo",
                  now ? "scale-100 opacity-100" : "scale-95 opacity-0",
                )}
              />
              <span className="relative flex flex-col gap-1 lg:flex-row lg:gap-3">
                <span
                  aria-hidden="true"
                  className={cx(
                    "inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums",
                    now
                      ? "border-barro-400 text-barro-400"
                      : done
                        ? "border-papel-300 text-papel-300"
                        : "border-linha-700 text-papel-400",
                  )}
                >
                  {done && !now ? <Check className="size-3.5" strokeWidth={2} /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className={cx("block text-xs font-medium sm:text-sm", now || done ? "text-papel-50" : "text-papel-400")}>
                    {s.title}
                    {now || done ? <span className="sr-only"> ({now ? ui.stepCurrent : ui.stepDone})</span> : null}
                  </span>
                  <span className="sr-only text-xs text-papel-400 lg:not-sr-only lg:block">{s.detail}</span>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
