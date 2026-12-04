"use client";

import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import AllstacksDemo from "@/components/demos/allstacks";
import CloudiabotDemo from "@/components/demos/cloudiabot";
import EstocaDemo from "@/components/demos/estoca";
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

export type LedgerRow = {
  id: string;
  company: string;
  role: string;
  period: string;
  location?: string;
  summary: string;
  stack: string[];
  demo?: LedgerDemoId;
  /** SVG monocromático já higienizado no servidor; null → wordmark em texto. */
  logoSvg: string | null;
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

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Citação do hero ou link direto para #experiencia-<id> abre aquela empresa.
  useEffect(() => {
    const ids = new Set(rows.map((r) => r.id));
    const sync = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id.startsWith(ROW_PREFIX)) return;
      const rowId = id.slice(ROW_PREFIX.length);
      if (!ids.has(rowId)) return;
      setOpen(rowId);
      setDemo((d) => (d === rowId ? d : null));
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [rows]);

  function toggleRow(id: string) {
    if (open === id) {
      setOpen(null);
      setDemo(null);
      return;
    }
    setOpen(id);
    setDemo(null);
    keepInView(id);
  }

  function toggleDemo(id: string) {
    if (demo === id) {
      setDemo(null);
      return;
    }
    if (open !== id) keepInView(id);
    setOpen(id);
    setDemo(id);
  }

  function pickTech(t: string | null) {
    const next = t === tech ? null : t;
    setTech(next);
    if (!next) {
      setStatus(s.cleared(rows.length));
      return;
    }
    const users = rows.filter((r) => r.stack.includes(next)).map((r) => r.company);
    const list = new Intl.ListFormat(s.listLocale, { style: "long", type: "conjunction" }).format(users);
    setStatus(s.usedAt(next, list, users.length, rows.length));
  }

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
            <ToggleChip pressed={tech === null} onClick={() => pickTech(null)}>
              {allLabel}
            </ToggleChip>
          </li>
          {shownTech.map((t) => (
            <li key={t}>
              <ToggleChip pressed={tech === t} onClick={() => pickTech(t)}>
                {t}
              </ToggleChip>
            </li>
          ))}
          {hiddenCount > 0 ? (
            <li>
              <button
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
        <p role="status" className={cx("mt-4 min-h-6 text-base text-papel-50", tech === null && "sr-only")}>
          {status}
        </p>
      </div>

      <ol className="mt-8 max-w-demo border-t border-linha-700">
        {rows.map((r) => {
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
              className="scroll-mt-20 border-b border-linha-700 py-6 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-8 md:py-8"
            >
              <div
                className={cx(
                  "transition-opacity duration-(--duration-micro) ease-standard md:pt-3",
                  dim && "opacity-60",
                )}
              >
                <p className="text-sm text-papel-300 tabular-nums">{r.period}</p>
                {r.location ? <p className="mt-0.5 text-sm text-papel-400">{r.location}</p> : null}
              </div>

              <div className="mt-2 min-w-0 md:mt-0">
                <div className={cx("transition-opacity duration-(--duration-micro) ease-standard", dim && "opacity-60")}>
                  <h3 className="text-xl font-semibold">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleRow(r.id)}
                      className="group -mx-2 flex min-h-11 w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-4 rounded-control px-2 py-1 text-left transition-colors duration-(--duration-micro) hover:bg-rio-900"
                    >
                      <span className="flex min-w-0 flex-col">
                        {r.logoSvg ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="inline-flex h-6 text-papel-50 [&>svg]:h-full [&>svg]:w-auto"
                              dangerouslySetInnerHTML={{ __html: r.logoSvg }}
                            />
                            <span className="sr-only">{r.company}</span>
                          </>
                        ) : (
                          <span className="tracking-tight text-papel-50 [font-stretch:88%]">{r.company}</span>
                        )}
                        <span className="mt-1 text-base font-normal text-papel-300">{r.role}</span>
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

                  <p className="measure mt-3 text-base text-papel-300">{r.summary}</p>

                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
                    {r.stack.map((t) => (
                      <li
                        key={t}
                        className={cx(
                          "rounded-control border px-2 py-0.5 text-sm transition-colors duration-(--duration-micro)",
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
                  "grid transition-[grid-template-rows,opacity] duration-(--duration-ui) ease-out-expo md:col-span-2",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                {/* Folga lateral/inferior para o anel de foco (2px + offset 3px) não ser cortado pelo overflow. */}
                <div className="-mx-2 min-h-0 overflow-hidden px-2 pb-2">
                  <div className="pt-6 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-8">
                    <div className="min-w-0 md:col-start-2">{r.details}</div>
                  </div>
                  {Demo ? (
                    <div id={demoId} className="min-w-0">
                      {demoOpen ? (
                        <div className="pt-8">
                          <Demo lang={lang} />
                        </div>
                      ) : null}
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
