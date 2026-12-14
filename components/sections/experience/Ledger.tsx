"use client";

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
  Fragment,
} from "react";
import { flushSync } from "react-dom";
import AllstacksDemo from "@/components/demos/allstacks";
import CloudiabotDemo from "@/components/demos/cloudiabot";
import EstocaDemo from "@/components/demos/estoca";
import { ASK_CITE_EVENT } from "@/components/sections/hero/cite";
import { ToggleChip } from "@/components/ui/Chip";
import { TechIcon } from "@/components/ui/TechIcon";
import { cx } from "@/components/ui/cx";
import type { DemoProps, EstimateRange, LedgerDemoId } from "@/content/site/types";
import type { CompanyBrandId } from "@/lib/brands";
import type { Lang } from "@/lib/i18n/config";
import { getLedgerStrings } from "./strings";

/**
 * Ilha do ledger (direcao.md §5.3, esteira E6; direcao-v2 §1.3/§3.2, esteira V5): filtra por
 * tecnologia (esmaece quem não usou, anuncia a contagem), abre a linha citada e monta a demo da
 * empresa só depois de "Ver na prática". "Ver resultados" é um <details> nativo que chega pronto do
 * servidor em `details` (abre sem JS, várias linhas ao mesmo tempo, para comparar empresas).
 * Cada linha é um território de cor (`data-brand`): logo, fio da coluna de datas, fundo do
 * "Ver resultados" no hover/foco, spotlight, o valor da faixa estimada e o botão "Ver na prática".
 * direcao-v4 §1.1: cada linha tem contexto, resultado em destaque e, opcional, uma faixa numérica
 * que em lg+ ocupa a coluna de números à direita e abaixo de lg desce para baixo do resultado.
 */

const DEMOS: Record<LedgerDemoId, ComponentType<DemoProps>> = {
  allstacks: AllstacksDemo,
  estoca: EstocaDemo,
  cloudiabot: CloudiabotDemo,
};

/** Quantos chips do filtro aparecem antes de "Mais N tecnologias" (§3.2: 8 + "Mais N"). */
const VISIBLE_TECH = 8;
const ROW_PREFIX = "experiencia-";
/** Duração do token `ui` (§3), para revelar a demo depois da expansão animada. */
const UI_MS = 240;
/** Espera inicial pelo fim da rolagem da citação (ex.: rolagem instantânea, que já terminou). */
const SETTLE_MS = 900;
/** Folga (px) além do ponto de parada esperado antes de corrigir. */
const SETTLE_SLACK = 48;
/** Sem eventos de scroll por este tempo = rolagem parada (fallback do `scrollend`). */
const IDLE_MS = 200;
/** Abaixo de md os chips ocupam a tela: o filtro vindo da faixa rola até as linhas (X5). */
const NARROW = "(max-width: 47.99rem)";
/** Quanto da 1ª linha filtrada precisa caber abaixo do status para dispensar a rolagem extra (px). */
const ROW_PEEK = 120;

export type LedgerRow = {
  id: string;
  /** Território de cor (lib/brands.ts); sem ele, a linha fica no ocre/neutros. */
  brand?: CompanyBrandId;
  company: string;
  role: string;
  period: string;
  /** O que a empresa faz (≤ 12 palavras). */
  context: string;
  /** Resultado em destaque. */
  summary: string;
  /** Faixa estimada pelo Vitor; sempre "min–max" + "estimativa minha", nunca contada. */
  estimate?: EstimateRange;
  stack: string[];
  demo?: LedgerDemoId;
  /** Logo da empresa (BrandLogo, renderizado no servidor). null → nome em texto. */
  logo: ReactNode;
  /** "Ver resultados" (Disclosure com resultados, métricas e links), renderizado no servidor. */
  details: ReactNode;
};

export type LedgerProps = {
  lang: Lang;
  rows: LedgerRow[];
  filterLabel: string;
  allLabel: string;
  showDemo: string;
  hideDemo: string;
  /** "Ver especialidades por área" (Disclosure do servidor), logo abaixo dos chips do filtro. */
  skills?: ReactNode;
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

/**
 * "Ver na prática" no tom da empresa (§1.3): contorno e texto `brand`; aberto, fundo `brand` com
 * texto rio-950. Mesma caixa do Button secondary/sm (44px de altura).
 */
const demoButton = (open: boolean) =>
  cx(
    "mt-3 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-brand px-3 text-sm font-medium",
    "transition-colors duration-(--duration-micro) ease-standard",
    open ? "bg-brand text-rio-950" : "text-brand hover:bg-brand-wash",
  );

/** Abre o "Ver resultados" de uma linha sem animar a altura (a rolagem que vem depois mede o final). */
function openDetailsNow(id: string) {
  const d = document.getElementById(`${ROW_PREFIX}${id}-detalhes`);
  if (!(d instanceof HTMLDetailsElement) || d.open) return;
  d.setAttribute("data-instant", "");
  d.open = true;
  requestAnimationFrame(() => requestAnimationFrame(() => d.removeAttribute("data-instant")));
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Ledger({ lang, rows, filterLabel, allLabel, showDemo, hideDemo, skills }: LedgerProps) {
  const s = getLedgerStrings(lang);
  const techs = useMemo(() => rankTech(rows), [rows]);
  const [demo, setDemo] = useState<string | null>(null);
  const [tech, setTech] = useState<string | null>(null);
  const [allTech, setAllTech] = useState(false);
  const [status, setStatus] = useState<ReactNode>("");
  const rowRefs = useRef(new Map<string, HTMLElement>());
  /** Demo que está saindo: continua montada até o recolhimento terminar (transitionend). */
  const [closingDemo, setClosingDemo] = useState<string | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  /** Mudança vinda de âncora/citação: aplica sem transição, para a rolagem medir a altura final. */
  const [instant, setInstant] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const focusMore = useRef(false);
  const revealId = useRef<string | null>(null);
  const revealTimer = useRef<number | undefined>(undefined);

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
     * Abre os detalhes da linha alvo e recolhe a demo de outra linha SEM transição e de forma
     * síncrona (flushSync): quem rola em seguida (o hero, logo após o evento de citação) já mede a
     * página na altura final, em vez de mirar no layout antigo e passar do ponto.
     */
    const apply = (rowId: string, sync = true) => {
      openDetailsNow(rowId);
      const update = () => {
        setInstant(true);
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

  /**
   * "Ver na prática": com a demo já expandida, leva o topo dela à tela e passa o foco para o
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
    revealId.current = id;
    window.clearTimeout(revealTimer.current);
    revealTimer.current = window.setTimeout(() => revealDemo(id), reducedMotion() ? 0 : UI_MS + 80);
    setDemo(id);
  }

  // Chip ativo fora dos 8 visíveis some ao ser desmarcado: o foco vai para "Mais tecnologias".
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
      // Cada nome no tom da empresa (§1.3: "LangChain: usado na [Allstacks]"); o resto da frase, neutro.
      const users = rows.filter((r) => r.stack.includes(next));
      const parts = new Intl.ListFormat(s.listLocale, { style: "long", type: "conjunction" }).formatToParts(
        users.map((r) => r.company),
      );
      let k = 0;
      const list = parts.map((p, i) => {
        if (p.type !== "element") return <Fragment key={i}>{p.value}</Fragment>;
        const r = users[k++];
        return (
          <span key={i} data-brand={r?.brand} className="text-brand">
            {p.value}
          </span>
        );
      });
      setStatus(
        s.usedAt(next, <Fragment key="list">{list}</Fragment>, users.length, rows.length).map((n, i) =>
          typeof n === "string" ? <Fragment key={i}>{n}</Fragment> : n,
        ),
      );
    },
    [rows, s],
  );

  function pickTech(t: string | null) {
    const next = t === tech ? null : t;
    if (next === null && t !== null && !allTech && techs.indexOf(t) >= VISIBLE_TECH) focusMore.current = true;
    applyTech(next);
  }

  /**
   * Pedido de rolagem até as linhas, feito só pelo pa:filter (faixa do hero e especialidades). Um
   * objeto novo a cada evento tratado: re-renderiza mesmo quando o filtro já era aquele, e o efeito
   * abaixo depende só dele, então um chip da própria seção nunca herda um pedido velho.
   */
  const [rowsRequest, setRowsRequest] = useState<{ tech: string; focusStatus: boolean } | null>(null);

  // X5 · faixa de stack do hero (S1): o runtime despacha pa:filter com o nome exato da tecnologia
  // e já rola até #experiencia. Aplica (não alterna) e anuncia; nome fora da lista é ignorado. Um
  // chip fora dos 8 visíveis aparece na hora (shownTech) e entra com o @starting-style do X5.
  useEffect(() => {
    const onFilter = (e: Event) => {
      const t = (e as CustomEvent<unknown>).detail;
      if (typeof t !== "string" || !techs.includes(t)) return;
      // B4: filtro pedido pelo teclado num item de especialidades (o evento sai síncrono do clique,
      // então o link ainda é o foco). O foco vai para o status, senão o próximo Tab volta ao bloco.
      const src = document.activeElement;
      const focusStatus = !!src?.closest("#experiencia-especialidades") && src.matches(":focus-visible");
      setRowsRequest({ tech: t, focusStatus });
      applyTech(t);
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, [techs, applyTech]);

  // O runtime rola até o topo da seção. Em tela estreita os chips enchem essa 1ª tela; no desktop,
  // com "especialidades" aberto, o bloco empurra status e linhas para baixo da dobra (v4 M1). Então,
  // depois do render (status já visível), se o status ou o topo da 1ª linha que usa a tecnologia
  // ficariam fora da janela com a seção no topo, troca a rolagem do runtime por uma até o status,
  // que fica logo acima da lista; se a linha ainda ficar longe dele, vai direto até ela. Em tela
  // estreita, sempre. Com RM, sem smooth. Roda 1× por pedido (deps: só o pedido).
  useEffect(() => {
    if (!rowsRequest) return;
    const first = rows.find((r) => r.stack.includes(rowsRequest.tech));
    const row = first ? rowRefs.current.get(first.id) : undefined;
    const status = document.getElementById("experiencia-status");
    if (!row || !status) return;
    if (rowsRequest.focusStatus) status.focus({ preventScroll: true });
    const statusTop = status.getBoundingClientRect().top;
    const gap = row.getBoundingClientRect().top - statusTop;
    const section = document.getElementById("experiencia");
    if (section && !window.matchMedia(NARROW).matches) {
      // Posições com a seção no topo da janela (independem de onde a rolagem suave está agora).
      const fromTop = statusTop - section.getBoundingClientRect().top;
      if (fromTop + gap + ROW_PEEK <= window.innerHeight) return;
    }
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
                <TechIcon name={t} />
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
        {skills}
        {/* Visível quando há filtro (é a resposta "LangChain: usado na Allstacks"); ao limpar, só anuncia. */}
        <p
          id="experiencia-status"
          role="status"
          tabIndex={-1}
          className={cx("mt-4 min-h-6 scroll-mt-6 text-base text-papel-50", tech === null && "sr-only")}
        >
          {status}
        </p>
      </div>

      {/* X1: cada linha revela com o fio de cima se desenhando (data-reveal="row", o fio é o
          border-t da própria linha) e, junto, o fio da empresa desce na borda esquerda (§1.3).
          X2: spotlight (M3, tingido pelo data-brand) e, com ponteiro fino, as vizinhas da linha
          sob o cursor passam o texto [data-ink] para papel-400 (M4, .ledger em globals.css). */}
      <ol className="ledger mt-8 max-w-demo border-b border-linha-700">
        {rows.map((r, i) => {
          const demoOpen = demo === r.id;
          const dim = tech !== null && !r.stack.includes(tech);
          const demoId = `${ROW_PREFIX}${r.id}-demo`;
          const Demo = r.demo ? DEMOS[r.demo] : null;
          // ≤ 5 chips + "+N" (§3.2); o chip do filtro ativo nunca fica escondido no "+N".
          const shown = r.stack.filter((t, j) => j < s.rowTech || t === tech);
          const rest = r.stack.length - shown.length;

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
              data-brand={r.brand}
              style={{ "--i": i } as CSSProperties}
              // Hover/foco da linha: fundo brand-wash (§1.3), no lugar do rio-900 de antes. Foco só por
              // teclado (:focus-visible), para o wash não ficar depois de um clique. Sob o wash, o
              // papel-400 cai para ~4,3:1; sobe para papel-300 (AA). O `!` cobre a linha focada por
              // teclado enquanto o ponteiro está em outra: o M4 (globals.css, seletor com #id) a
              // esmaeceria para papel-400 sobre o wash. Só [data-ink=""]: o valor da faixa
              // (data-ink="value") mantém o text-brand da empresa no foco, como no hover.
              className="relative scroll-mt-6 border-t border-linha-700 py-6 pl-4 transition-colors duration-(--duration-micro) ease-standard hover:bg-brand-wash has-[:focus-visible]:bg-brand-wash hover:[&_.text-papel-400]:text-papel-300 has-[:focus-visible]:[&_.text-papel-400]:text-papel-300 has-[:focus-visible]:[&_[data-ink='']]:text-papel-300! md:grid md:grid-cols-[8.5rem_minmax(0,1fr)] md:gap-x-8 md:py-8 md:pl-5 lg:scroll-mt-20"
            >
              {/* Fio da empresa: 2px em `brand` na borda esquerda, desce de cima para baixo depois
                  que o fio de cima (X1) atravessa a linha. Embrulhado porque os filhos diretos da
                  linha recebem a animação de texto do X1 (transform), que anularia o scaleY. Sem
                  JS, com RM ou citado: inteiro. */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-0.5">
                <span
                  className={cx(
                    "block h-full w-full origin-top bg-brand transition-opacity duration-(--duration-ui)",
                    dim && "opacity-40",
                    // Atraso e duração do desenho só no transform: a opacidade do filtro acompanha o
                    // texto da linha (--duration-ui, sem atraso).
                    "motion-safe:[transition-property:transform,opacity] motion-safe:ease-(--ease-in-out-quart)",
                    "motion-safe:[transition-duration:var(--duration-draw),var(--duration-ui)]",
                    "motion-safe:[transition-delay:calc(min(var(--i,0),var(--stagger-max))*var(--stagger-row)+var(--duration-draw)*0.4),0s]",
                    "motion-safe:[html[data-motion=on]_li:not([data-revealed])_&]:scale-y-0",
                  )}
                />
              </span>

              {/* Esmaecer = texto todo em papel-400 (5,56:1 sobre rio-950, AA), sem opacity; acende e
                  apaga em --duration-ui (X5). [data-ink] = texto que o M4 esmaece. */}
              <div className="md:pt-1">
                <p data-ink="" className={cx("text-sm tabular-nums transition-colors duration-(--duration-ui)", tone(dim, "text-papel-300"))}>
                  {r.period}
                </p>
              </div>

              {/* xl+: a coluna de números (w-44) é reservada em toda linha, com ou sem faixa, para o
                  texto ter a mesma medida nas cinco; a faixa fica nela em posição absoluta. Em lg
                  (1024) a coluna deixaria o texto com ~228px (v4 M2): lá a faixa fica sob o resumo. */}
              <div className="mt-2 min-w-0 md:mt-0 xl:relative xl:pr-52">
                <h3 className="text-xl font-semibold">
                  {r.logo ? (
                    <>
                      {/* Logo fora do critério de contraste de texto; esmaecido pelo filtro só na opacidade. */}
                      <span className={cx("flex h-7 items-center transition-opacity duration-(--duration-ui)", dim && "opacity-45")}>
                        {r.logo}
                      </span>
                      <span className="sr-only">{r.company}</span>
                    </>
                  ) : (
                    <span data-ink="" className={cx("tracking-tight transition-colors duration-(--duration-ui) [font-stretch:88%]", tone(dim, "text-papel-50"))}>
                      {r.company}
                    </span>
                  )}
                  <span data-ink="" className={cx("mt-1 block text-base font-normal transition-colors duration-(--duration-ui)", tone(dim, "text-papel-300"))}>
                    {r.role}
                  </span>
                </h3>
                {dim ? <p className="sr-only">{s.notUsed(tech!)}</p> : null}

                <p data-ink="" className={cx("measure mt-2 text-sm transition-colors duration-(--duration-ui)", tone(dim, "text-papel-400"))}>
                  {r.context}
                </p>

                {/* Resumo em balance (! vence o `p { pretty }` global, fora de layer): sem "de IA." sozinho na última linha (v12, A3). */}
                <p data-ink="" className={cx("measure mt-3 text-base text-balance! transition-colors duration-(--duration-ui)", tone(dim, "text-papel-300"))}>
                  {r.summary}
                </p>

                {/* Faixa estimada (direcao-v4 §1.1): texto puro, sem data-count, sem animação própria
                    (entra com o reveal da linha). O valor visual é aria-hidden; o leitor de tela lê
                    "de 50 a 200 <rótulo>, estimativa minha". xl+: coluna à direita, no topo do cargo
                    (logo h-7 + mt-1 = top-8). Esmaecida pelo filtro: o valor vai para papel-400. */}
                {r.estimate ? (
                  <p className="mt-4 text-sm text-papel-400 xl:absolute xl:top-8 xl:right-0 xl:mt-0 xl:w-44 xl:text-right">
                    <span
                      aria-hidden="true"
                      data-ink="value"
                      className={cx(
                        "block text-2xl leading-tight font-semibold tabular-nums transition-colors duration-(--duration-ui)",
                        tone(dim, "text-brand"),
                      )}
                    >
                      {s.estimate.shown(r.estimate.min, r.estimate.max)}
                    </span>
                    <span className="sr-only">{s.estimate.spoken(r.estimate.min, r.estimate.max)} </span>
                    <span className="mt-1 block text-balance">{r.estimate.label}</span>
                    <span className="sr-only">, </span>
                    <span className="mt-1 block">{s.estimate.qualifier}</span>
                  </p>
                ) : null}

                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
                  {shown.map((t) => (
                    <li
                      key={t}
                      className={cx(
                        "inline-flex items-center gap-1.5 rounded-control border px-2 py-0.5 text-sm transition-colors duration-(--duration-ui)",
                        t === tech
                          ? "border-barro-400 bg-marca-900 text-papel-50"
                          : "border-linha-700 text-papel-400",
                      )}
                    >
                      <TechIcon name={t} />
                      {t}
                    </li>
                  ))}
                  {rest > 0 ? (
                    // As demais ficam listadas no "Ver resultados"; aqui só a contagem.
                    <li className="px-1 py-0.5 text-sm text-papel-400 tabular-nums">
                      <span aria-hidden="true">+{rest}</span>
                      <span className="sr-only">{s.moreTech(rest)}</span>
                    </li>
                  ) : null}
                </ul>

                {r.details}

                {Demo ? (
                  <button
                    type="button"
                    aria-expanded={demoOpen}
                    aria-controls={demoId}
                    onClick={() => toggleDemo(r.id)}
                    className={demoButton(demoOpen)}
                  >
                    {demoOpen ? hideDemo : showDemo}
                    {/* Nome acessível distinto por linha ("Ver na prática — Estoca"). */}
                    <span className="sr-only"> — {r.company}</span>
                  </button>
                ) : null}
              </div>

              {/* Demo da empresa: grid-template-rows 0fr → 1fr (token `ui`), montada só ao abrir. */}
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
                    "grid min-w-0 scroll-mt-6 outline-none md:col-span-2 lg:scroll-mt-20",
                    instant ? "transition-none" : "transition-[grid-template-rows] duration-(--duration-ui) ease-out-expo",
                    demoOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  {/* Folga lateral/inferior para o anel de foco (2px + offset 3px) não ser cortado pelo overflow. */}
                  <div className="-mx-2 min-h-0 overflow-hidden px-2 pb-2">
                    {demoOpen || closingDemo === r.id ? (
                      <div className="pt-8">
                        <Demo lang={lang} />
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
