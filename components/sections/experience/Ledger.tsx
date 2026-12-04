"use client";

import { ChevronDown } from "lucide-react";
import { FILTER_EVENT } from "@/components/motion/runtime";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import AllstacksDemo from "@/components/demos/allstacks";
import CloudiabotDemo from "@/components/demos/cloudiabot";
import EstocaDemo from "@/components/demos/estoca";
import { ASK_CITE_EVENT } from "@/components/sections/hero/cite";
import { buttonClasses } from "@/components/ui/Button";
import { ToggleChip } from "@/components/ui/Chip";
import { cx } from "@/components/ui/cx";
import type { DemoProps, LedgerDemoId } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { getLedgerStrings } from "./strings";

/**
 * Ilha do ledger (direcao.md §5.3, esteira E6): expande 1 empresa por vez, filtra por
 * tecnologia (esmaece quem não usou, anuncia a contagem) e monta a demo da empresa só depois
 * de "Ver na prática". O corpo de cada linha (destaques, métricas, links) chega pronto do
 * servidor em `details`, então não vira JS.
 */

const DEMOS: Record<LedgerDemoId, ComponentType<DemoProps>> = {
  allstacks: AllstacksDemo,
  estoca: EstocaDemo,
  cloudiabot: CloudiabotDemo,
};

/** Quantos chips aparecem antes de "Mais tecnologias". */
const VISIBLE_TECH = 12;
const ROW_PREFIX = "experiencia-";
/** Duração do token `ui` (§3), para reposicionar a linha depois do recolhimento animado. */
const UI_MS = 240;
/** Espera inicial pelo fim da rolagem da citação (ex.: rolagem instantânea, que já terminou). */
const SETTLE_MS = 900;
/** Folga (px) além do ponto de parada esperado antes de corrigir. */
const SETTLE_SLACK = 48;
/** Sem eventos de scroll por este tempo = rolagem parada (fallback do `scrollend`). */
const IDLE_MS = 200;
/** Abaixo de md os chips ocupam a tela: o filtro vindo da faixa rola até as linhas (X5). */
const NARROW = "(max-width: 47.99rem)";

export type LedgerRow = {
  id: string;
  company: string;
  role: string;
  period: string;
  location?: string;
  summary: string;
  stack: string[];
  demo?: LedgerDemoId;
  /**
   * Logo monocromático (arquivo próprio em public/), pintado com currentColor via mask-image;
   * `ratio` = largura/altura lida do viewBox no build. null → wordmark em texto.
   */
  logo: { src: string; ratio: number } | null;
  /** Destaques, métricas e links renderizados no servidor. */
  details: ReactNode;
};

export type LedgerProps = {
  lang: Lang;
  rows: LedgerRow[];
  filterLabel: string;
  allLabel: string;
  showDemo: string;
  hideDemo: string;
};

/** Tecnologias por frequência (mais empresas primeiro) e, no empate, pela ordem em que aparecem. */
function rankTech(rows: LedgerRow[]): string[] {
  const count = new Map<string, number>();
  for (const r of rows) for (const t of new Set(r.stack)) count.set(t, (count.get(t) ?? 0) + 1);
  const order = [...count.keys()];
  return order.sort((a, b) => count.get(b)! - count.get(a)! || order.indexOf(a) - order.indexOf(b));
}

/** Cor do texto numa linha esmaecida pelo filtro: papel-400 mantém AA; fora do filtro, a cor normal. */
const tone = (dim: boolean, normal: string) => (dim ? "text-papel-400" : normal);

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Ledger({ lang, rows, filterLabel, allLabel, showDemo, hideDemo }: LedgerProps) {
  const s = getLedgerStrings(lang);
  const techs = useMemo(() => rankTech(rows), [rows]);
  const [open, setOpen] = useState<string | null>(null);
  const [demo, setDemo] = useState<string | null>(null);
  const [tech, setTech] = useState<string | null>(null);
  const [allTech, setAllTech] = useState(false);
  const [status, setStatus] = useState("");
  const rowRefs = useRef(new Map<string, HTMLElement>());
  const timer = useRef<number | undefined>(undefined);
  /** Demo que está saindo: continua montada até o recolhimento terminar (transitionend). */
  const [closingDemo, setClosingDemo] = useState<string | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  /** Mudança vinda de âncora/citação: aplica sem transição, para a rolagem medir a altura final. */
  const [instant, setInstant] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const focusMore = useRef(false);
  const revealId = useRef<string | null>(null);
  const revealTimer = useRef<number | undefined>(undefined);

  /** Depois do recolhimento de uma linha acima, a linha aberta pode ter subido para fora da tela. */
  const keepInView = useCallback((id: string) => {
    window.clearTimeout(timer.current);
    const reduce = reducedMotion();
    timer.current = window.setTimeout(
      () => {
        const el = rowRefs.current.get(id);
        if (el && el.getBoundingClientRect().top < 0) {
          el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
        }
      },
      reduce ? 0 : UI_MS + 20,
    );
  }, []);

  const settleCancel = useRef<(() => void) | null>(null);

  /**
   * Citação/âncora: a rolagem suave calcula o destino no início, e seções acima podem mudar de
   * altura no caminho (demo trocando fallback → app). Depois que a rolagem termina (scrollend,
   * ou rolagem ociosa por IDLE_MS), confere onde a linha parou e corrige: 1ª vez suave, 2ª "instant"
   * ("auto" herdaria o scroll-behavior: smooth do <html>).
   * Qualquer gesto da pessoa durante a espera cancela, para nunca puxar a página de volta.
   */
  const settle = useCallback((id: string) => {
    settleCancel.current?.();
    const ctl = new AbortController();
    let fallback = 0;
    let done = false;
    const cancel = () => {
      done = true;
      window.clearTimeout(fallback);
      ctl.abort();
      if (settleCancel.current === cancel) settleCancel.current = null;
    };
    settleCancel.current = cancel;
    for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) {
      window.addEventListener(ev, cancel, { once: true, passive: true, signal: ctl.signal });
    }

    const afterScroll = (fn: () => void) => {
      const go = () => {
        window.clearTimeout(fallback);
        window.removeEventListener("scrollend", onEnd);
        window.removeEventListener("scroll", onScroll);
        requestAnimationFrame(() => requestAnimationFrame(() => !done && fn()));
      };
      // Só o fim da rolagem da página conta; o de uma caixa interna (chips, demo) não.
      const onEnd = (e: Event) => {
        if (e.target === document || e.target === document.documentElement) go();
      };
      // Sem scrollend (Safari antigo): considera terminado após IDLE_MS sem eventos de scroll.
      const onScroll = () => {
        window.clearTimeout(fallback);
        fallback = window.setTimeout(go, IDLE_MS);
      };
      window.addEventListener("scrollend", onEnd, { signal: ctl.signal });
      window.addEventListener("scroll", onScroll, { passive: true, signal: ctl.signal });
      fallback = window.setTimeout(go, SETTLE_MS);
    };

    const check = (pass: number) => {
      const el = rowRefs.current.get(id);
      if (!el) return cancel();
      const top = el.getBoundingClientRect().top;
      // Onde a linha deveria parar: scroll-margin da linha + scroll-padding do <html> (barra mobile).
      const expected =
        (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) +
        (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
      const root = document.documentElement;
      const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
      if (top >= 0 && (top <= expected + SETTLE_SLACK || atBottom)) return cancel();
      el.scrollIntoView({ block: "start", behavior: pass === 0 && !reducedMotion() ? "smooth" : "instant" });
      if (pass >= 1) return cancel();
      afterScroll(() => check(pass + 1));
    };

    afterScroll(() => check(0));
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(closeTimer.current);
      window.clearTimeout(revealTimer.current);
      settleCancel.current?.();
    },
    [],
  );

  // Citação do hero ou link direto para #experiencia-<id> abre aquela empresa e garante que
  // ela termine visível no topo (ver `settle`).
  useEffect(() => {
    const ids = new Set(rows.map((r) => r.id));
    const rowOf = (id: string) => {
      if (!id.startsWith(ROW_PREFIX)) return null;
      const rowId = id.slice(ROW_PREFIX.length);
      return ids.has(rowId) ? rowId : null;
    };
    let frame = 0;
    /**
     * Abre a linha alvo e recolhe a aberta SEM transição e de forma síncrona (flushSync): quem
     * rola em seguida (o hero, logo após o evento de citação) já mede a página na altura final,
     * em vez de mirar no layout antigo e passar do ponto.
     */
    const apply = (rowId: string, sync = true) => {
      const update = () => {
        setInstant(true);
        setOpen(rowId);
        setDemo((d) => (d === rowId ? d : null));
        setClosingDemo(null);
      };
      // flushSync não pode rodar dentro do próprio efeito (1ª chamada, ao montar).
      if (sync) flushSync(update);
      else update();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setInstant(false));
    };
    // O hero emite este evento ANTES de chamar scrollIntoView.
    const onCite = (e: Event) => {
      const rowId = rowOf(String((e as CustomEvent<{ id?: string }>).detail?.id ?? ""));
      if (rowId) apply(rowId);
    };
    const sync = (fromEvent = true) => {
      const rowId = rowOf(decodeURIComponent(window.location.hash.slice(1)));
      if (!rowId) return;
      apply(rowId, fromEvent);
      settle(rowId);
    };
    const onHash = () => sync();
    sync(false);
    window.addEventListener(ASK_CITE_EVENT, onCite);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(ASK_CITE_EVENT, onCite);
      window.removeEventListener("hashchange", onHash);
    };
  }, [rows, settle]);

  /** Tira a demo de cena sem cortar o recolhimento: desmonta no transitionend (ou no fallback). */
  const retireDemo = useCallback((id: string | null) => {
    if (!id) return;
    setClosingDemo(id);
    window.clearTimeout(closeTimer.current);
    // Fallback: transitionend pode não vir (aba em 2º plano, reduced-motion com duração ~0).
    closeTimer.current = window.setTimeout(
      () => setClosingDemo((c) => (c === id ? null : c)),
      reducedMotion() ? 0 : UI_MS + 80,
    );
  }, []);

  function toggleRow(id: string) {
    retireDemo(demo);
    setDemo(null);
    if (open === id) {
      setOpen(null);
      return;
    }
    setOpen(id);
    keepInView(id);
  }

  /**
   * "Ver na prática": com o painel já expandido, leva o topo da demo à tela e passa o foco para o
   * contêiner (tabIndex -1). Chamado no transitionend da demo, ou pelo fallback de tempo; o que
   * vier primeiro consome `revealId`, o outro não faz nada.
   */
  const revealDemo = useCallback((id: string) => {
    if (revealId.current !== id) return;
    revealId.current = null;
    window.clearTimeout(revealTimer.current);
    const el = document.getElementById(`${ROW_PREFIX}${id}-demo`);
    if (!el) return;
    el.scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  }, []);

  function toggleDemo(id: string) {
    retireDemo(demo);
    if (demo === id) {
      revealId.current = null;
      window.clearTimeout(revealTimer.current);
      setDemo(null);
      return;
    }
    // O reveal substitui o keepInView: ele já leva a demo (dentro da linha) para o topo.
    window.clearTimeout(timer.current);
    revealId.current = id;
    window.clearTimeout(revealTimer.current);
    revealTimer.current = window.setTimeout(() => revealDemo(id), reducedMotion() ? 0 : UI_MS + 80);
    setOpen(id);
    setDemo(id);
  }

  // Chip ativo fora dos 12 visíveis some ao ser desmarcado: o foco vai para "Mais tecnologias".
  useEffect(() => {
    if (!focusMore.current) return;
    focusMore.current = false;
    moreRef.current?.focus();
  }, [tech]);

  /** Aplica o filtro (ou limpa, com null) e escreve a linha do status (aria-live). */
  const applyTech = useCallback(
    (next: string | null) => {
      setTech(next);
      if (!next) {
        setStatus(s.cleared(rows.length));
        return;
      }
      const users = rows.filter((r) => r.stack.includes(next)).map((r) => r.company);
      const list = new Intl.ListFormat(s.listLocale, { style: "long", type: "conjunction" }).format(users);
      setStatus(s.usedAt(next, list, users.length, rows.length));
    },
    [rows, s],
  );

  function pickTech(t: string | null) {
    const next = t === tech ? null : t;
    if (next === null && t !== null && !allTech && techs.indexOf(t) >= VISIBLE_TECH) focusMore.current = true;
    applyTech(next);
  }

  /**
   * Pedido de rolagem até as linhas, feito só pelo pa:filter (tela estreita). Um objeto novo a cada
   * evento tratado: re-renderiza mesmo quando o filtro já era aquele, e o efeito abaixo depende só
   * dele, então um chip da própria seção nunca herda um pedido velho. Fora da tela estreita, null.
   */
  const [rowsRequest, setRowsRequest] = useState<{ tech: string } | null>(null);

  // X5 · faixa de stack do hero (S1): o runtime despacha pa:filter com o nome exato da tecnologia
  // e já rola até #experiencia. Aplica (não alterna) e anuncia; nome fora da lista é ignorado. Um
  // chip fora dos 12 visíveis aparece na hora (shownTech) e entra com o @starting-style do X5.
  useEffect(() => {
    const onFilter = (e: Event) => {
      const t = (e as CustomEvent<unknown>).detail;
      if (typeof t !== "string" || !techs.includes(t)) return;
      setRowsRequest(window.matchMedia(NARROW).matches ? { tech: t } : null);
      applyTech(t);
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, [techs, applyTech]);

  // Em tela estreita, os chips enchem a 1ª tela da seção e as linhas filtradas ficariam abaixo da
  // dobra: depois do render (status já visível), troca a rolagem do runtime por uma até o status,
  // que fica logo acima da lista; se a 1ª linha que usa a tecnologia ainda ficar fora da tela, vai
  // direto até ela. Com RM, sem smooth. Roda 1× por pedido (deps: só o pedido).
  useEffect(() => {
    if (!rowsRequest) return;
    const first = rows.find((r) => r.stack.includes(rowsRequest.tech));
    const row = first ? rowRefs.current.get(first.id) : undefined;
    const status = document.getElementById("experiencia-status");
    if (!row || !status) return;
    const gap = row.getBoundingClientRect().top - status.getBoundingClientRect().top;
    const target = gap < window.innerHeight * 0.6 ? status : row;
    target.scrollIntoView({ block: "start", behavior: reducedMotion() ? "instant" : "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rows é estável (props do servidor); reexecutar por ele rolaria sem pedido
  }, [rowsRequest]);

  // O chip ativo nunca fica escondido atrás de "Mais tecnologias".
  const hiddenCount = Math.max(0, techs.length - VISIBLE_TECH);
  const shownTech = allTech ? techs : techs.filter((t, i) => i < VISIBLE_TECH || t === tech);

  return (
    <div>
      <div role="group" aria-labelledby="experiencia-filtro" className="max-w-demo">
        <p id="experiencia-filtro" className="text-sm text-papel-400">
          {filterLabel}
        </p>
        <ul className="mt-3 flex flex-wrap gap-2" id="experiencia-tecnologias">
          <li>
            <ToggleChip pressed={tech === null} onClick={() => pickTech(null)} className="chip-press">
              {allLabel}
            </ToggleChip>
          </li>
          {shownTech.map((t) => (
            <li key={t}>
              <ToggleChip pressed={tech === t} onClick={() => pickTech(t)} className="chip-press">
                {t}
              </ToggleChip>
            </li>
          ))}
          {hiddenCount > 0 ? (
            <li>
              <button
                ref={moreRef}
                type="button"
                aria-expanded={allTech}
                aria-controls="experiencia-tecnologias"
                onClick={() => setAllTech((v) => !v)}
                className="inline-flex min-h-11 cursor-pointer items-center px-2.5 text-sm text-papel-300 underline decoration-controle-500 underline-offset-4 transition-colors duration-(--duration-micro) hover:text-papel-50 hover:decoration-papel-300"
              >
                {allTech ? s.lessTech : s.moreTech(hiddenCount)}
              </button>
            </li>
          ) : null}
        </ul>
        {/* Visível quando há filtro (é a resposta "LangChain: usado na Allstacks"); ao limpar, só anuncia. */}
        <p id="experiencia-status" role="status" className={cx("mt-4 min-h-6 scroll-mt-6 text-base text-papel-50", tech === null && "sr-only")}>
          {status}
        </p>
      </div>

      {/* X1: cada linha revela com o fio de cima se desenhando (data-reveal="row", o fio é o
          border-t da própria linha). X2: spotlight (M3) e, com ponteiro fino, as vizinhas da linha
          sob o cursor passam o texto [data-ink] para papel-400 (M4, .ledger em globals.css). */}
      <ol className="ledger mt-8 max-w-demo border-b border-linha-700">
        {rows.map((r, i) => {
          const isOpen = open === r.id;
          const demoOpen = demo === r.id;
          const dim = tech !== null && !r.stack.includes(tech);
          const panelId = `${ROW_PREFIX}${r.id}-detalhes`;
          const demoId = `${ROW_PREFIX}${r.id}-demo`;
          const Demo = r.demo ? DEMOS[r.demo] : null;

          return (
            <li
              key={r.id}
              id={`${ROW_PREFIX}${r.id}`}
              ref={(el) => {
                if (el) rowRefs.current.set(r.id, el);
                else rowRefs.current.delete(r.id);
              }}
              data-reveal="row"
              data-spotlight=""
              style={{ "--i": i } as CSSProperties}
              className="relative scroll-mt-6 border-t lg:scroll-mt-20 border-linha-700 py-6 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-8 md:py-8"
            >
              {/* Esmaecer = texto todo em papel-400 (5,56:1 sobre rio-950, AA), sem opacity; acende e
                  apaga em --duration-ui (X5). [data-ink] = texto que o M4 esmaece. */}
              <div className="md:pt-3">
                <p data-ink="" className={cx("text-sm tabular-nums transition-colors duration-(--duration-ui)", tone(dim, "text-papel-300"))}>
                  {r.period}
                </p>
                {r.location ? <p className="mt-0.5 text-sm text-papel-400">{r.location}</p> : null}
              </div>

              <div className="mt-2 min-w-0 md:mt-0">
                <div>
                  <h3 className="text-xl font-semibold">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleRow(r.id)}
                      className="group -mx-2 flex min-h-11 w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-4 rounded-control px-2 py-1 text-left transition-colors duration-(--duration-micro) hover:bg-rio-900"
                    >
                      <span className="flex min-w-0 flex-col">
                        {r.logo ? (
                          <>
                            <span
                              aria-hidden="true"
                              data-ink=""
                              className={cx("block h-6 max-w-full bg-current transition-colors duration-(--duration-ui)", tone(dim, "text-papel-50"))}
                              style={{
                                aspectRatio: r.logo.ratio,
                                maskImage: `url("${r.logo.src}")`,
                                WebkitMaskImage: `url("${r.logo.src}")`,
                                maskRepeat: "no-repeat",
                                WebkitMaskRepeat: "no-repeat",
                                maskSize: "contain",
                                WebkitMaskSize: "contain",
                                maskPosition: "left center",
                                WebkitMaskPosition: "left center",
                              }}
                            />
                            <span className="sr-only">{r.company}</span>
                          </>
                        ) : (
                          <span data-ink="" className={cx("tracking-tight transition-colors duration-(--duration-ui) [font-stretch:88%]", tone(dim, "text-papel-50"))}>{r.company}</span>
                        )}
                        <span data-ink="" className={cx("mt-1 text-base font-normal transition-colors duration-(--duration-ui)", tone(dim, "text-papel-300"))}>{r.role}</span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className={cx(
                          "size-5 shrink-0 text-papel-400 transition-transform duration-(--duration-ui) ease-out-expo group-hover:text-papel-50",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                  </h3>
                  {dim ? <p className="sr-only">{s.notUsed(tech!)}</p> : null}

                  <p data-ink="" className={cx("measure mt-3 text-base transition-colors duration-(--duration-ui)", tone(dim, "text-papel-300"))}>
                    {r.summary}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
                    {r.stack.map((t) => (
                      <li
                        key={t}
                        className={cx(
                          "rounded-control border px-2 py-0.5 text-sm transition-colors duration-(--duration-ui)",
                          t === tech
                            ? "border-barro-400 bg-marca-900 text-papel-50"
                            : "border-linha-700 text-papel-400",
                        )}
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                {Demo ? (
                  <button
                    type="button"
                    aria-expanded={demoOpen}
                    aria-controls={demoId}
                    onClick={() => toggleDemo(r.id)}
                    className={buttonClasses("secondary", "sm", "mt-5")}
                  >
                    {demoOpen ? hideDemo : showDemo}
                  </button>
                ) : null}
              </div>

              {/* Abrir/fechar sem Framer: grid-template-rows 0fr → 1fr (token `ui`). Recolhido = inert. */}
              <div
                id={panelId}
                inert={!isOpen}
                className={cx(
                  "grid md:col-span-2",
                  instant ? "transition-none" : "transition-[grid-template-rows,opacity] duration-(--duration-ui) ease-out-expo",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                {/* Folga lateral/inferior para o anel de foco (2px + offset 3px) não ser cortado pelo overflow. */}
                <div className="-mx-2 min-h-0 overflow-hidden px-2 pb-2">
                  <div className="pt-6 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-8">
                    <div className="min-w-0 md:col-start-2">{r.details}</div>
                  </div>
                  {Demo ? (
                    <div
                      id={demoId}
                      inert={!demoOpen}
                      tabIndex={-1}
                      onTransitionEnd={(e) => {
                        if (e.target !== e.currentTarget || e.propertyName !== "grid-template-rows") return;
                        if (demoOpen) return revealDemo(r.id);
                        setClosingDemo((c) => (c === r.id ? null : c));
                      }}
                      className={cx(
                        "grid min-w-0 scroll-mt-6 outline-none lg:scroll-mt-20",
                        instant ? "transition-none" : "transition-[grid-template-rows] duration-(--duration-ui) ease-out-expo",
                        demoOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                      )}
                    >
                      <div className="-mx-2 min-h-0 overflow-hidden px-2 pb-2">
                        {demoOpen || closingDemo === r.id ? (
                          <div className="pt-8">
                            <Demo lang={lang} />
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
